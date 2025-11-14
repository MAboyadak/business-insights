import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { createMysqlConfig } from './mysql.config';
import { ConfigService } from '@nestjs/config';
import { createPool, Pool, PoolConnection } from 'mysql2/promise';
import { LoggerService } from '../../logger/logger.service';

@Injectable()
export class Mysql2Service implements OnModuleInit, OnModuleDestroy {
    private pool: Pool;
    private isConnected = false;
    
    constructor(
        private readonly configService: ConfigService,
        private readonly logger: LoggerService
    ) {
    }
    
    async onModuleInit(): Promise<void> {
        try {
            await this.initializeConnection();
            this.logger.log('MySQL connection pool initialized successfully');
        } catch (error) {
            this.logger.error('Failed to initialize MySQL connection pool', error);
            throw error;
        }
    }
    
    async onModuleDestroy(): Promise<void> {
        try {
            if (this.pool && this.isConnected) {
                await this.pool.end();
                this.isConnected = false;
                this.logger.log('MySQL connection pool closed successfully');
            }
        } catch (error) {
            this.logger.error('Error closing MySQL connection pool', error);
        }
    }
    
    private async initializeConnection(): Promise<void> {
        const mysqlConfig = createMysqlConfig(this.configService);
        
        this.pool = createPool(mysqlConfig);
        
        try {
            const connection = await this.pool.getConnection();
            await connection.ping();
            connection.release();
            this.isConnected = true;
        } catch (error) {
            this.logger.error('Failed to establish initial database connection', error);
            throw error;
        }
    }
    
    async query(sql: string, params?: any[]): Promise<any> {
        if (!this.isConnected || !this.pool) {
            throw new Error('Database connection is not available');
        }
        
        try {
            const [rows] = await this.pool.query(sql, params);
            return rows;
        } catch (error) {
            this.logger.error(`Query failed: ${sql}`, {
                params: params,
                error: error,
            });
            throw error;
        }
    }

    async execute(sql: string, params?: any[]): Promise<any> {
        if (!this.isConnected || !this.pool) {
            throw new Error('Database connection is not available');
        }
        
        try {
            const [rows] = await this.pool.execute(sql, params);
            return rows;
        } catch (error) {
            this.logger.error(`Execute failed: ${sql}`, {
                params: params,
                error: error,
            });
            throw error;
        }
    }
    
    async getConnection(): Promise<PoolConnection> {
        if (!this.isConnected || !this.pool) {
            throw new Error('Database connection is not available');
        }
        
        try {
            return await this.pool.getConnection();
        } catch (error) {
            this.logger.error('Failed to get database connection', error);
            throw error;
        }
    }
    
    async healthCheck(): Promise<boolean> {
        if (!this.isConnected || !this.pool) {
            return false;
        }
        
        try {
            const connection = await this.pool.getConnection();
            await connection.ping();
            connection.release();
            return true;
        } catch (error) {
            this.logger.warn('Database health check failed', error);
            return false;
        }
    }
    
    getPoolStats(): any {
        if (!this.pool) {
            return null;
        }        
        return {
            isConnected: this.isConnected,
            poolExists: !!this.pool,
        };
    }
}