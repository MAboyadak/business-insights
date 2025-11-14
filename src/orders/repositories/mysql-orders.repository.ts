import { Injectable } from '@nestjs/common';
import { OrdersRepositoryInterface } from './orders-repository.interface';
import { Mysql2Service } from '@/database/mysql/mysql.service';
import { SearchPeriodType } from '@/common/types/search-period.type';
import { BranchUtils } from '@/common/utils/branch-utils';
import { MetricResponseDto } from '@/common/dto/metric-response.dto';
import { MostSellingItemDto } from '@/common/dto/most-selling-item.dto';

@Injectable()
export class MysqlOrdersRepository implements OrdersRepositoryInterface {
    constructor(
        private readonly mysqlService: Mysql2Service,
    ){}

    async getTotalOrders(store_id: string, branch_ids: string[], search_period: SearchPeriodType): Promise<MetricResponseDto> {
        const { condition: branchCondition, normalizedBranchIds } = BranchUtils.generateBranchCondition(branch_ids);

        const query = `
            SELECT count(*) as value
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

    async getTotalCustomers(store_id: string, branch_ids: string[], search_period: SearchPeriodType): Promise<MetricResponseDto> {
        const { condition: branchCondition, normalizedBranchIds } = BranchUtils.generateBranchCondition(branch_ids);

        const query = `
            SELECT COUNT(DISTINCT customer_id) as value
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

    async getMostSellingItems(store_id: string, branch_ids: string[], search_period: SearchPeriodType, limit: number = 5): Promise<MostSellingItemDto[]> {
        const { condition: branchCondition, normalizedBranchIds } = BranchUtils.generateBranchCondition(branch_ids);

        const query = `
            SELECT 
                item_id,
                item_en_name as item_name,
                item_ar_name as item_name_ar,
                SUM(item_quantity) as total_orders
            FROM order_items
            WHERE store_id = ?
            ${branchCondition}
            AND order_date >= toDateTime(?)
            AND order_date < toDateTime(?)
            GROUP BY item_id, item_en_name, item_ar_name
            ORDER BY total_orders DESC
            LIMIT ?
        `;

        const params = BranchUtils.buildQueryParams(
            store_id,
            normalizedBranchIds,
            search_period.start_date,
            search_period.end_date
        );
        const limitedParams = [...params, limit];

        const result = await this.mysqlService.query(query, limitedParams);
        const rows: MostSellingItemDto[] = Array.isArray(result) ? result.map((r: any) => ({
            item_id: r?.item_id ?? '',
            item_name: r?.item_name ?? '',
            item_name_ar: r?.item_name_ar ?? '',
            total_orders: Number(r?.total_orders ?? 0),
        })) : [];

        return rows;
    }
}