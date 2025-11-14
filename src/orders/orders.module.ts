import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { MysqlOrdersRepository } from '@/orders/repositories/mysql-orders.repository';

@Module({
    controllers: [OrdersController],
    providers: [
        OrdersService,
        {
            provide: 'OrdersRepo',
            useClass: MysqlOrdersRepository,
        },
    ]
})
export class OrdersModule {}
