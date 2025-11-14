import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { Mysql2Service } from '@/database/mysql/mysql.service';

describe('AppController', () => {
  let appController: AppController;
  let appService: AppService;
  let mysqlService: jest.Mocked<Mysql2Service>;

  const mockMysqlService = {
    healthCheck: jest.fn(),
    getPoolStats: jest.fn(),
  } as any;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        AppService,
        {
          provide: Mysql2Service,
          useValue: mockMysqlService,
        },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
    appService = app.get<AppService>(AppService);
    mysqlService = app.get(Mysql2Service);

    jest.clearAllMocks();
  });

  describe('getHealth', () => {
    it('should return "ok"', () => {
      expect(appController.getHealth()).toBe('ok');
    });
  });

  describe('getDatabaseHealth', () => {
    it('should return database health status when healthy', async () => {
      mockMysqlService.healthCheck.mockResolvedValue(true);
      mockMysqlService.getPoolStats.mockReturnValue({
        isConnected: true,
        poolExists: true,
      });

      const result = await appController.getDatabaseHealth();

      expect(result.status).toBe('healthy');
      expect(result.database).toBe('connected');
      expect(result.poolStats).toBeDefined();
      expect(result.timestamp).toBeDefined();
    });

    it('should return unhealthy status when database is down', async () => {
      mockMysqlService.healthCheck.mockResolvedValue(false);
      mockMysqlService.getPoolStats.mockReturnValue({
        isConnected: false,
        poolExists: true,
      });

      const result = await appController.getDatabaseHealth();

      expect(result.status).toBe('unhealthy');
      expect(result.database).toBe('disconnected');
    });
  });
});
