import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import { Readable } from 'stream';

export class GoogleDriveService {
  private drive;

  constructor(auth: OAuth2Client) {
    this.drive = google.drive({ version: 'v3', auth: auth as any });
  }

  async uploadFile(fileName: string, mimeType: string, content: Buffer | string) {
    const stream = new Readable();
    stream.push(content);
    stream.push(null);

    const response = await this.drive.files.create({
      requestBody: {
        name: fileName,
        mimeType: mimeType,
      },
      media: {
        mimeType: mimeType,
        body: stream,
      },
      fields: 'id',
    });

    return response.data.id;
  }

  async getFile(fileId: string) {
    const response = await this.drive.files.get({
      fileId: fileId,
      alt: 'media',
    }, { responseType: 'arraybuffer' });

    return response.data;
  }

  async listFiles() {
    const response = await this.drive.files.list({
      pageSize: 10,
      fields: 'nextPageToken, files(id, name)',
    });
    return response.data.files;
  }

  async getFileDetails(fileId: string) {
    const response = await this.drive.files.get({
      fileId: fileId,
      fields: 'id, name, webViewLink, thumbnailLink, webContentLink',
    });
    return response.data;
  }
}
