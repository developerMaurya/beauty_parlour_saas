import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errors: unknown[] = [];
    let code = 'INTERNAL_ERROR';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const resBody = exception.getResponse();
      if (typeof resBody === 'string') {
        message = resBody;
      } else if (typeof resBody === 'object' && resBody !== null) {
        const bodyObj = resBody as Record<string, unknown>;
        if (Array.isArray(bodyObj.message)) {
          message = bodyObj.message[0] ? String(bodyObj.message[0]) : 'Validation failed';
          errors = bodyObj.message;
        } else if (typeof bodyObj.message === 'string') {
          message = bodyObj.message;
        }
        if (Array.isArray(bodyObj.errors)) {
          errors = bodyObj.errors;
        }
        if (typeof bodyObj.code === 'string') {
          code = bodyObj.code;
        }
      }
    } else if (exception instanceof Error) {
      message = exception.message || message;
      this.logger.error(`[${request.method}] ${request.url} -> ${message}`, exception.stack);
    }

    response.status(status).json({
      success: false,
      code,
      message,
      errors,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}

