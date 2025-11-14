import { Injectable } from '@nestjs/common';
import { AsyncLocalStorage } from 'async_hooks';
import { v4 as uuidv4 } from 'uuid';

export interface TraceContext {
  traceId: string;
}

@Injectable()
export class TraceContextService {
  private readonly asyncLocalStorage = new AsyncLocalStorage<TraceContext>();

  setTraceId(traceId: string): void {
    this.asyncLocalStorage.enterWith({ traceId });
  }

  getTraceId(): string | undefined {
    const context = this.asyncLocalStorage.getStore();
    return context?.traceId;
  }

  generateTraceId(): string {
    return uuidv4();
  }

  runWithTraceId<T>(traceId: string, fn: () => T): T {
    return this.asyncLocalStorage.run({ traceId }, fn);
  }
} 