import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { TraceContextService } from '../services/trace-context.service';

@Injectable()
export class TraceIdInterceptor implements NestInterceptor {
  private readonly logger = new Logger(TraceIdInterceptor.name);

  constructor(private readonly traceContextService: TraceContextService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const traceId = request.headers['x-trace-id'] || this.traceContextService.generateTraceId();
    
    // Set the trace ID in the request object for easy access
    request.traceId = traceId;
    
    // Set the trace ID in the response headers
    response.setHeader('X-Trace-ID', traceId);
    
    // Log request start
    this.logRequestStart(request, traceId);
    
    // Run the request with trace context
    return this.traceContextService.runWithTraceId(traceId, () => {
      return next.handle().pipe(
        tap((data) => {
          // Log successful request completion
          this.logRequestSuccess(request, response, data, traceId);
        }),
        catchError((error) => {
          // Log request error
          this.logRequestError(request, response, error, traceId);
          throw error;
        })
      );
    });
  }

  private logRequestStart(request: any, traceId: string): void {
    const requestInfo = {
      method: request.method,
      url: request.url,
      headers: this.sanitizeHeaders(request.headers),
      body: this.sanitizeBody(request.body),
      query: request.query,
      params: request.params,
      ip: request.ip,
      userAgent: request.headers['user-agent'],
    };

    this.logger.log(
      `Request started: ${request.method} ${request.url}`,
      {
        traceId,
        type: 'request_start',
        request: requestInfo,
      }
    );
  }

  private logRequestSuccess(request: any, response: any, data: any, traceId: string): void {
    const responseInfo = {
      statusCode: response.statusCode,
      headers: this.sanitizeHeaders(response.getHeaders()),
      data: this.sanitizeResponse(data),
    };

    this.logger.log(
      `Request completed successfully: ${request.method} ${request.url} - ${response.statusCode}`,
      {
        traceId,
        type: 'request_success',
        response: responseInfo,
      }
    );
  }

  private logRequestError(request: any, response: any, error: any, traceId: string): void {
    const errorInfo = {
      name: error.name,
      message: error.message,
      stack: error.stack,
      statusCode: error.status || 500,
    };

    this.logger.error(
      `Request failed: ${request.method} ${request.url} - ${errorInfo.statusCode}`,
      {
        traceId,
        type: 'request_error',
        error: errorInfo,
      }
    );
  }

  private sanitizeHeaders(headers: any): any {
    if (!headers) return {};
    
    const sanitized = { ...headers };
    // Remove sensitive headers
    delete sanitized.authorization;
    delete sanitized.cookie;
    delete sanitized['x-api-key'];
    return sanitized;
  }

  private sanitizeBody(body: any): any {
    if (!body) return {};
    
    const sanitized = { ...body };
    // Remove sensitive fields
    delete sanitized.password;
    delete sanitized.token;
    delete sanitized.secret;
    return sanitized;
  }

  private sanitizeResponse(data: any): any {
    if (!data) return null;
    
    // For large responses, truncate to avoid log flooding
    const dataString = JSON.stringify(data);
    if (dataString.length > 1000) {
      return {
        truncated: true,
        size: dataString.length,
        preview: dataString.substring(0, 1000) + '...',
      };
    }
    
    return data;
  }
} 