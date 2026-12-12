import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const { method, url } = http.getRequest();
    const start = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          const { statusCode } = http.getResponse();
          this.logger.log(
            `${method} ${url} ${statusCode} - ${Date.now() - start}ms`,
          );
        },
        error: (err) => {
          const status =
            typeof err?.getStatus === 'function' ? err.getStatus() : 500;
          this.logger.warn(
            `${method} ${url} ${status} - ${Date.now() - start}ms`,
          );
        },
      }),
    );
  }
}