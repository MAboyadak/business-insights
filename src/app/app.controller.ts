import { Controller, Get } from '@nestjs/common';
import { AppService } from '../app/app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('health')
  getHealth(): string {
    return this.appService.getHealth();
  }

  @Get('db-health')
  async getDatabaseHealth(): Promise<any> {
    return this.appService.getDatabaseHealth();
  }
}
