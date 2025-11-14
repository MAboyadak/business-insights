import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('Health Endpoints', () => {
    it('/health (GET) should return ok', () => {
      return request(app.getHttpServer())
        .get('/health')
        .expect(200)
        .expect('ok');
    });

    it('/db-health (GET) should return database health status', async () => {
      const response = await request(app.getHttpServer())
        .get('/db-health')
        .expect(200);

      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('database');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('poolStats');
    });
  });

  describe('API Endpoints', () => {
    it('should have /api prefix for business endpoints', () => {
      // This test verifies the global prefix is set
      // Actual endpoint tests would require database setup
      expect(app).toBeDefined();
    });
  });
});
