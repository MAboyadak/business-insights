import { Global, Module } from '@nestjs/common';
import { Mysql2Service } from './mysql/mysql.service';

@Global()
@Module({
    providers:[Mysql2Service],
    exports:[Mysql2Service]
})
export class DatabaseModule {}