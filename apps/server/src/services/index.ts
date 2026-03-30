import { GoogleAuthService } from '@expensemind/auth';
import { AIService } from '@expensemind/ai';
import dotenv from 'dotenv';

dotenv.config();

export const authService = new GoogleAuthService({
  clientId: process.env.GOOGLE_CLIENT_ID || '',
  clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  redirectUri: process.env.REDIRECT_URI || 'http://localhost:5173' || 'https://electric-exciting-shepherd.ngrok-free.app',
});

export const aiService = new AIService(process.env.GEMINI_API_KEY || '');
