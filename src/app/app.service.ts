import { Injectable } from '@nestjs/common';
import { Mysql2Service } from '../database/mysql/mysql.service';

@Injectable()
export class AppService {
  constructor(private readonly mysqlService: Mysql2Service) {}

  getHealth(): string {
    return 'ok';
  }

  async getDatabaseHealth(): Promise<any> {
    const isHealthy = await this.mysqlService.healthCheck();
    const poolStats = this.mysqlService.getPoolStats();
    
    return {
      status: isHealthy ? 'healthy' : 'unhealthy',
      database: isHealthy ? 'connected' : 'disconnected',
      poolStats,
      timestamp: new Date().toISOString(),
    };
  }
}
