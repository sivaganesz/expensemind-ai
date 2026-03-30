import { authService } from './services';
import { User, IUser } from './models';

export interface Context {
  user: IUser | null;
}

export const getContext = async ({ req }: { req: any }): Promise<Context> => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return { user: null };

  try {
    const payload: any = authService.verifyAccessToken(token, process.env.JWT_SECRET || 'secret');
    const user = await User.findById(payload.id);
    return { user };
  } catch (err) {
    console.error('[Auth] Token verification failed:', err);
    return { user: null };
  }
};
