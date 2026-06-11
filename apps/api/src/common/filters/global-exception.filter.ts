import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import * as Sentry from '@sentry/nestjs';
import type { Request, Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 'SERVER_ERROR';
    let message = 'Something went wrong. Our team has been notified.';
    let field: string | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'object' && body !== null) {
        const payload = body as Record<string, unknown>;
        if (typeof payload.code === 'string') code = payload.code;
        if (typeof payload.field === 'string') field = payload.field;
        if (Array.isArray(payload.message)) {
          message = String(payload.message[0]);
        } else if (typeof payload.message === 'string') {
          message = payload.message;
        }
      } else if (typeof body === 'string') {
        message = body;
      }
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === 'P2002') {
        status = HttpStatus.CONFLICT;
        code = 'DUPLICATE_ENTRY';
        message = 'This record already exists';
      }
      if (exception.code === 'P2025') {
        status = HttpStatus.NOT_FOUND;
        code = 'NOT_FOUND';
        message = 'Record not found';
      }
    }

    if (
      Number(status) >= Number(HttpStatus.INTERNAL_SERVER_ERROR) &&
      process.env.SENTRY_DSN
    ) {
      Sentry.captureException(exception, {
        extra: { url: req.url, method: req.method },
      });
    }

    res.status(status).json({
      success: false,
      error: { code, message, ...(field ? { field } : {}) },
      timestamp: new Date().toISOString(),
      path: req.url,
    });
  }
}
