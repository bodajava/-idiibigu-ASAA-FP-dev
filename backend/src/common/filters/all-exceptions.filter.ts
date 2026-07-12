import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'An unexpected error occurred. Please try again later.';
    let code = 'INTERNAL_SERVER_ERROR';
    let details: any = null;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') {
        message = res;
      } else if (res && typeof res === 'object') {
        const obj = res as any;
        message = obj.message || exception.message;
        if (obj.details) {
          details = obj.details;
        } else if (Array.isArray(obj.message)) {
          message = obj.message.join(', ');
          details = { validationErrors: obj.message };
        }
        if (obj.code) {
          code = obj.code;
        }
      }
    } else if (exception instanceof Error) {
      const msg = exception.message.toLowerCase();
      if (
        msg.includes('payloadtoolarge') ||
        msg.includes('entity too large') ||
        msg.includes('request entity too large')
      ) {
        status = HttpStatus.PAYLOAD_TOO_LARGE;
        message = 'The uploaded file exceeds the allowed size (50 MB). Please reduce the file size and try again.';
        code = 'PAYLOAD_TOO_LARGE';
      } else if (msg.includes('limit') && msg.includes('content')) {
        status = HttpStatus.PAYLOAD_TOO_LARGE;
        message = 'The uploaded file exceeds the allowed size (50 MB). Please reduce the file size and try again.';
        code = 'PAYLOAD_TOO_LARGE';
      } else {
        message = exception.message || 'An unexpected error occurred.';
      }
    }

    // Assign appropriate error codes if not set
    if (code === 'INTERNAL_SERVER_ERROR') {
      if (status === HttpStatus.NOT_FOUND) code = 'NOT_FOUND';
      else if (status === HttpStatus.BAD_REQUEST) code = 'VALIDATION_FAILED';
      else if (status === HttpStatus.UNAUTHORIZED) code = 'AUTH_INVALID_CREDENTIALS';
      else if (status === HttpStatus.FORBIDDEN) code = 'INSUFFICIENT_PERMISSIONS';
      else if (status === HttpStatus.CONFLICT) code = 'CONCURRENCY_CONFLICT';
      else if (status === HttpStatus.PAYLOAD_TOO_LARGE) code = 'PAYLOAD_TOO_LARGE';
      else if (status === 423) code = 'FISCAL_PERIOD_LOCKED';
    }

    // Extract details if exception has a custom details property
    if (exception && typeof exception === 'object' && 'details' in exception) {
      details = (exception as any).details;
    }

    // Log the error
    const isClientError = status >= 400 && status < 500;
    if (isClientError) {
      // 4xx errors (Authentication, validation, conflicts): log as warning without stack trace to avoid spam
      this.logger.warn(`Client Error [${status}] on ${request.method} ${request.url}: ${message}`);
    } else {
      // 5xx and other system errors: log with full stack trace
      const errorStack = exception instanceof Error ? exception.stack : undefined;
      const errorMessage = exception instanceof Error ? exception.message : String(exception);
      this.logger.error(
        `Unhandled Exception [${status}] on ${request.method} ${request.url}: ${errorMessage}`,
        errorStack,
      );
    }

    response.status(status).json({
      success: false,
      code,
      message,
      ...(details ? { details } : {}),
    });
  }
}
