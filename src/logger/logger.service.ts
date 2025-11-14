import { Inject, Injectable, Logger, LoggerService as NestLoggerService } from "@nestjs/common";
import { WINSTON_MODULE_NEST_PROVIDER } from "nest-winston";
import { TraceContextService } from "../common/services/trace-context.service";

@Injectable()
export class LoggerService implements NestLoggerService {
    
    constructor(
        @Inject(WINSTON_MODULE_NEST_PROVIDER) private readonly winstonLogger: NestLoggerService,
        private readonly traceContextService: TraceContextService
    ){}

    private enrichContext(context?: any): any {
        const traceId = this.traceContextService.getTraceId();
        if (traceId) {
            return {
                ...context,
                traceId,
            };
        }
        return context;
    }

    log(message: string, context?: any) {
        this.winstonLogger.log(message, this.enrichContext(context));
    }

    error(message: string, context?: any) {
        this.winstonLogger.error(message, this.enrichContext(context));
    }

    warn(message: string, context?: any) {
        this.winstonLogger.warn(message, this.enrichContext(context));
    }
    
}