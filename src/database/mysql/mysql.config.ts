import { ConfigService } from "@nestjs/config";

export interface MysqlConfig {
    host: string;
    port: number;
    user: string;
    password: string;
    database: string;
    connectionLimit?: number;
    waitForConnections?: boolean;
    queueLimit?: number;
    connectTimeout?: number;
}

export const createMysqlConfig = (configService: ConfigService) :MysqlConfig => ({
    host: configService.get('DB_MYSQL_HOST', ''),
    port: configService.get('DB_MYSQL_PORT', 0),
    user: configService.get('DB_MYSQL_USER', ''),
    password: configService.get('DB_MYSQL_PASSWORD', ''),
    database: configService.get('DB_MYSQL_DATABASE', ''),
    connectionLimit: configService.get('DB_MYSQL_CONNECTION_LIMIT', 10),
    waitForConnections: true,
    queueLimit: 0,
    connectTimeout: 15000,
});