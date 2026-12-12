import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';

@Injectable()
export class UserClientService {
  private readonly logger = new Logger(UserClientService.name);
  private readonly baseUrl =
    process.env.USER_SERVICE_URL ?? 'http://localhost:3001';

  // HTTP call ke User Service: apakah user dengan ID tersebut ada?
  async userExists(userId: number): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/users/${userId}`, {
        signal: AbortSignal.timeout(3000),
      });
      if (response.status === 404) {
        return false;
      }
      if (!response.ok) {
        throw new Error(`User Service membalas status ${response.status}`);
      }
      return true;
    } catch (error) {
      this.logger.error(`Gagal menghubungi User Service: ${error}`);
      throw new ServiceUnavailableException(
        'User Service tidak dapat dihubungi',
      );
    }
  }
}