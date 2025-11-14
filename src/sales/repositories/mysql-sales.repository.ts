import { Injectable } from '@nestjs/common';
import { SalesRepositoryInterface } from './sales-repository.interface';
import { Mysql2Service } from '@/database/mysql/mysql.service';
import { SearchPeriodType } from '@/common/types/search-period.type';
import { BranchUtils } from '@/common/utils/branch-utils';
import { MetricResponseDto } from '@/common/dto/metric-response.dto';
import { TopBranchDto } from '@/common/dto/top-branch.dto';

@Injectable()
export class MysqlSalesRepository implements SalesRepositoryInterface {
    constructor(
        private readonly mysqlService: Mysql2Service,
    ){}

    async getNetSales(store_id: string, branch_ids: string[], search_period: SearchPeriodType): Promise<MetricResponseDto> {
        const { condition: branchCondition, normalizedBranchIds } = BranchUtils.generateBranchCondition(branch_ids);

        const query = `
            SELECT
                COALESCE(SUM(gmv - discount_amount), 0) AS value
            FROM orders_consolidation
            WHERE store_id = ?
            ${branchCondition}
            AND date >= toDateTime(?)
            AND date <= toDateTime(?);

        `;
        
        const params = BranchUtils.buildQueryParams(
            store_id,
            normalizedBranchIds,
            search_period.start_date,
            search_period.end_date
        );

        const result = await this.mysqlService.query(query, params);
        const response: MetricResponseDto = {
            value: result?.[0]?.value ?? 0,
            start_date: search_period.start_date,
            end_date: search_period.end_date,
        };
        return response;
    }

    async getAvgTicketSize(store_id: string, branch_ids: string[], search_period: SearchPeriodType): Promise<MetricResponseDto> {
        const { condition: branchCondition, normalizedBranchIds } = BranchUtils.generateBranchCondition(branch_ids);

        const query = `
            SELECT
                CASE WHEN COUNT(*) = 0 THEN 0
                ELSE COALESCE(SUM(gmv - discount_amount) / COUNT(*), 0)
                END AS value
            FROM orders_consolidation
            WHERE store_id = ?
            ${branchCondition}
            AND date >= toDateTime(?)
            AND date < toDateTime(?);
        `;

        const params = BranchUtils.buildQueryParams(
            store_id,
            normalizedBranchIds,
            search_period.start_date,
            search_period.end_date
        );

        const result = await this.mysqlService.query(query, params);
        const response: MetricResponseDto = {
            value: result?.[0]?.value ?? 0,
            start_date: search_period.start_date,
            end_date: search_period.end_date,
        };
        return response;
    }

    async getTotalSales(store_id: string, branch_ids: string[], search_period: SearchPeriodType): Promise<MetricResponseDto> {
        const { condition: branchCondition, normalizedBranchIds } = BranchUtils.generateBranchCondition(branch_ids);

        const query = `
            SELECT
                COALESCE(SUM(gmv), 0) AS value
            FROM orders_consolidation
            WHERE store_id = ?
            ${branchCondition}
            AND date >= toDateTime(?)
            AND date < toDateTime(?)
        `;
        
        const params = BranchUtils.buildQueryParams(
            store_id,
            normalizedBranchIds,
            search_period.start_date,
            search_period.end_date
        );

        const result = await this.mysqlService.query(query, params);
        const response: MetricResponseDto = {
            value: result?.[0]?.value ?? 0,
            start_date: search_period.start_date,
            end_date: search_period.end_date,
        };

        return response;
    }

    async getTopBranches(store_id: string, branch_ids: string[], search_period: SearchPeriodType, limit: number = 5): Promise<TopBranchDto[]> {
        const { condition: branchCondition, normalizedBranchIds } = BranchUtils.generateBranchCondition(branch_ids);
        const query = `
            SELECT
                branch_id,
                branch_name,
                branch_name_ar,
                COALESCE(SUM(gmv), 0) AS total_sales,
                COUNT(*) AS total_orders
            FROM orders_consolidation
            WHERE store_id = ?
            ${branchCondition}
            AND date >= toDateTime(?)
            AND date < toDateTime(?)
            GROUP BY branch_id, branch_name, branch_name_ar
            ORDER BY total_sales DESC, total_orders DESC
            LIMIT ?
        `;

        const params = BranchUtils.buildQueryParams(
            store_id,
            normalizedBranchIds,
            search_period.start_date,
            search_period.end_date,
        );
        const limitedParams = [...params, limit];
        const result = await this.mysqlService.query(query, limitedParams);
        const rows: TopBranchDto[] = Array.isArray(result) ? result.map((r: any) => ({
            branch_id: r?.branch_id ?? '',
            branch_name: r?.branch_name ?? '',
            branch_name_ar: r?.branch_name_ar ?? '',
            total_sales: Number(r?.total_sales ?? 0),
            total_orders: Number(r?.total_orders ?? 0),
        })) : [];

        return rows;
    }
}