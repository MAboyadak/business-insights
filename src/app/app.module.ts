import { Module } from '@nestjs/common';
import { AppController } from '../app/app.controller';
import { AppService } from '../app/app.service';
import { SalesModule } from '../sales/sales.module';
import { DatabaseModule } from '../database/database.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { WinstonModule } from 'nest-winston';
import { LoggerModule } from '@/logger/logger.module';
import { OrdersModule } from '@/orders/orders.module';
import { ReviewsModule } from '@/reviews/reviews.module';
import { WinstonLoggerFactory } from '@/common/config/logger.conf';
import { TraceIdInterceptor } from '@/common/interceptors/trace-id.interceptor';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    WinstonModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => WinstonLoggerFactory(configService),
    }),
    LoggerModule,
    DatabaseModule,
    SalesModule,
    OrdersModule,
    ReviewsModule
  ],
  controllers: [AppController],
  providers: [AppService, TraceIdInterceptor],
})
export class AppModule {}
