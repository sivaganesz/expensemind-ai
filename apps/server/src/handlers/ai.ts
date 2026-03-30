import { implement } from '@orpc/server';
import { contract } from '../contract';
import { aiService } from '../services';
import { GoogleDriveService } from '@expensemind/drive';
import { Transaction } from '../models';
import { OAuth2Client } from 'google-auth-library';
import dotenv from 'dotenv';

dotenv.config();

const os = implement(contract);

export const aiHandlers = {
  parseReceipt: os.parseReceipt.handler(async ({ input, context }: any) => {
    if (!context.user) throw new Error('Unauthorized');
    console.log(`[AI] Image Upload started for user: ${context.user.email}`);

    try {
      if (!context.user.accessToken) {
        throw new Error('User has no Google access token. Please re-login.');
      }

      const oauth2Client = new OAuth2Client(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        process.env.REDIRECT_URI
      );
      
      oauth2Client.setCredentials({ 
        access_token: context.user.accessToken,
        refresh_token: context.user.refreshToken 
      });

      console.log('[Auth] Verifying Google credentials...');
      try {
        const { token } = await oauth2Client.getAccessToken();
        if (token && token !== context.user.accessToken) {
          console.log('[Auth] Google Access Token successfully refreshed');
          context.user.accessToken = token;
          await context.user.save();
        }
      } catch (authError: any) {
        console.error('[Auth] Token refresh failed details:', authError.response?.data || authError.message);
        throw new Error(`Google Auth failed: ${authError.message}. Please try logging out and in again.`);
      }

      const existingCategories = await Transaction.distinct('category', { userId: context.user._id });

      console.log('[AI] Running OCR (Tesseract)...');
      const ocrText = await aiService.performOCR(Buffer.from(input.image, 'base64'));
      
      console.log('[AI] Parsing text with Gemini...');
      const parsed = await aiService.parseExpense(ocrText, existingCategories);
      console.log('[AI] Parsed Response:', JSON.stringify(parsed, null, 2));
      
      // Calculate total from items + GST
      const calculatedSubtotal = parsed.items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);
      const finalTotal = calculatedSubtotal + (parsed.gst || 0);

      console.log('[Drive] Uploading receipt to Google Drive...');
      const driveService = new GoogleDriveService(oauth2Client);
      
      const driveFileId = await driveService.uploadFile(
        `receipt-${Date.now()}.png`,
        'image/png',
        Buffer.from(input.image, 'base64')
      );

      console.log('[AI] Success: Receipt processed and stored.');
      return { 
        ...parsed, 
        total: Number(finalTotal.toFixed(2)),
        subtotal: Number(calculatedSubtotal.toFixed(2)),
        gst: parsed.gst || 0,
        rawTotal: parsed.rawTotal || parsed.total || finalTotal,
        type: 'expense',
        paymentMethod: parsed.paymentMethod || 'Credit Card',
        driveFileId 
      };
    } catch (error: any) {
      console.error('[AI] Image Processing Error Object:', error);
      throw new Error(`Processing failed: ${error.message}`);
    }
  }),

  parseVoice: os.parseVoice.handler(async ({ input, context }: any) => {
    if (!context.user) throw new Error('Unauthorized');
    try {
      const existingCategories = await Transaction.distinct('category', { userId: context.user._id });
      const parsed = await aiService.parseExpense(input.text, existingCategories);
      
      // Calculate total from items + GST
      const calculatedSubtotal = (parsed.items || []).reduce((sum: number, item: any) => sum + ((item.price || 0) * (item.quantity || 1)), 0);
      const finalTotal = calculatedSubtotal + (parsed.gst || 0);

      return {
        ...parsed,
        total: parsed.total || Number(finalTotal.toFixed(2)) || parsed.rawTotal || 0,
        subtotal: parsed.subtotal || Number(calculatedSubtotal.toFixed(2)),
        gst: parsed.gst || 0,
        rawTotal: parsed.rawTotal || parsed.total || finalTotal,
        type: parsed.type || 'expense',
        paymentMethod: parsed.paymentMethod || 'Cash'
      };
    } catch (error: any) {
      console.error('[AI] Voice Parsing Failed:', error.message);
      throw new Error(`Voice parsing failed: ${error.message}`);
    }
  }),

  getReceiptUrl: os.getReceiptUrl.handler(async ({ input, context }: any) => {
    if (!context.user) throw new Error('Unauthorized');
    try {
      console.log(`[Auth] Debug - Action: ${input.fileId ? 'Get Receipt' : 'Upload Receipt'}`);
      console.log(`[Auth] Debug - Has Access Token: ${!!context.user.accessToken}`);
      console.log(`[Auth] Debug - Has Refresh Token: ${!!context.user.refreshToken}`);

      const oauth2Client = new OAuth2Client(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        process.env.REDIRECT_URI
      );
      oauth2Client.setCredentials({ 
        access_token: context.user.accessToken,
        refresh_token: context.user.refreshToken 
      });

      const driveService = new GoogleDriveService(oauth2Client);
      const details = await driveService.getFileDetails(input.fileId);
      
      return { 
        url: details.webViewLink || `https://drive.google.com/file/d/${input.fileId}/view`,
        thumbnail: details.thumbnailLink ?? undefined
      };
    } catch (error: any) {
      console.error('[Drive] Error fetching file details:', error);
      throw new Error(`Failed to retrieve receipt link: ${error.message}`);
    }
  }),
};
