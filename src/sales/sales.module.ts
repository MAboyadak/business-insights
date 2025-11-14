import { Module } from '@nestjs/common';
import { SalesController } from '@/sales/sales.controller';
import { MysqlSalesRepository } from '@/sales/repositories/mysql-sales.repository';
import { SalesService } from '@/sales/sales.service';

@Module({
    controllers:[SalesController],
    providers:[
        SalesService,
        {
            provide: 'SalesRepo',
            useClass: MysqlSalesRepository,
        }
    ]
})
export class SalesModule {}