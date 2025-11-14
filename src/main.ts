import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { ArgumentsHost, RequestMethod } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app/app.module';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { TraceIdInterceptor } from './common/interceptors/trace-id.interceptor';
// import { FormDataToDtoPipe } from './common/pipes/form-data-to-dto.pipe';

async function bootstrap() {
  
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));
  app.enableCors();
  app.setGlobalPrefix('api', {
    exclude: [
      {path:'/health', method: RequestMethod.GET},
      {path:'/db-health', method: RequestMethod.GET},
      {path:'/api-docs', method: RequestMethod.GET},
    ],
  });

  // Swagger/OpenAPI Documentation
  const config = new DocumentBuilder()
    .setTitle('Business Analytics API')
    .setDescription('A robust REST API for business analytics including sales, orders, and customer reviews metrics')
    .setVersion('1.0')
    .addTag('Health', 'Health check endpoints')
    .addTag('Sales', 'Sales analytics endpoints')
    .addTag('Orders', 'Order analytics endpoints')
    .addTag('Reviews', 'Review and feedback analytics endpoints')
    .addServer('http://localhost:3000', 'Local development server')
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document, {
    customSiteTitle: 'Business Analytics API Docs',
    customfavIcon: 'https://nestjs.com/img/logo-small.svg',
    customCss: '.swagger-ui .topbar { display: none }',
  });

  // Register the Trace ID interceptor globally
  const traceIdInterceptor = app.get(TraceIdInterceptor);
  app.useGlobalInterceptors(traceIdInterceptor);

  app.useGlobalFilters({
    catch(exception: any, host: ArgumentsHost): any {
      console.log('Unhandled exception: ', exception);
      throw exception;
    }
  } as any);

  // app.useGlobalPipes(new FormDataToDtoPipe());

  const configService = app.get(ConfigService);
  const port = configService.get('PORT') ?? 3000;
  await app.listen(port);
  
  console.log(`🚀 Server is running on port ${port}`);
  console.log(`📚 API Documentation: http://localhost:${port}/api-docs`);
  console.log(`❤️  Health Check: http://localhost:${port}/health`);
}
bootstrap();
