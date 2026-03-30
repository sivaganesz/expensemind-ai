import { implement } from '@orpc/server';
import { contract } from '../contract';
import { authService } from '../services';
import { User } from '../models';

const os = implement(contract);

export const authHandlers = {
  getAuthUrl: os.getAuthUrl.handler(async () => {
    console.log('[Auth] Generating Google Auth URL');
    return { url: authService.getAuthUrl() };
  }),

  callback: os.callback.handler(async ({ input }) => {
    console.log('[Auth] Callback received. Processing code...');
    try {
      const tokens = await authService.getTokens(input.code);
      const payload = await authService.verifyIdToken(tokens.id_token!);
      
      console.log(`[Auth] User authenticated: ${payload?.email}`);

      let user = await User.findOne({ googleId: payload?.sub });
      if (!user) {
        console.log('[Auth] Creating new user in database');
        user = await User.create({
          googleId: payload?.sub,
          email: payload?.email,
          name: payload?.name,
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token,
        });
      } else {
        console.log('[Auth] Updating existing user tokens');
        user.accessToken = tokens.access_token || user.accessToken;
        user.refreshToken = tokens.refresh_token || user.refreshToken;
        await user.save();
      }
      
      const token = authService.createAccessToken({ id: user._id, email: user.email }, process.env.JWT_SECRET || 'secret');
      console.log('[Auth] Success: JWT Token generated');
      return { token };
    } catch (error: any) {
      console.error('[Auth] Callback Error:', error.message);
      throw new Error(`Authentication failed: ${error.message}`);
    }
  }),
};
