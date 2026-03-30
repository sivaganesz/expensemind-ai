import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';

export interface AuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export class GoogleAuthService {
  private client: OAuth2Client;

  constructor(config: AuthConfig) {
    this.client = new OAuth2Client(
      config.clientId,
      config.clientSecret,
      config.redirectUri
    );
  }

  getAuthUrl() {
    return this.client.generateAuthUrl({
      access_type: 'offline',
      scope: [
        'https://www.googleapis.com/auth/userinfo.profile',
        'https://www.googleapis.com/auth/userinfo.email',
        'https://www.googleapis.com/auth/drive.file'
      ],
      prompt: 'consent'
    });
  }

  async getTokens(code: string) {
    const { tokens } = await this.client.getToken(code);
    return tokens;
  }

  async verifyIdToken(idToken: string) {
    const ticket = await this.client.verifyIdToken({
      idToken,
      audience: this.client._clientId
    });
    return ticket.getPayload();
  }

  createAccessToken(payload: any, secret: string) {
    return jwt.sign(payload, secret, { expiresIn: '12h' }); // Extended to 12 hours
  }

  verifyAccessToken(token: string, secret: string) {
    return jwt.verify(token, secret);
  }
}
