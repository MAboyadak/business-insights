import { Global, Module } from "@nestjs/common";
import { LoggerService } from "./logger.service";
import { TraceContextService } from "../common/services/trace-context.service";

@Global()
@Module({ 
  providers: [LoggerService, TraceContextService],
  exports: [LoggerService, TraceContextService],
})
export class LoggerModule{}