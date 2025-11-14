import { SearchPeriodType } from "@/common/types/search-period.type";
import { MetricResponseDto } from "@/common/dto/metric-response.dto";
import { MostSellingItemDto } from "@/common/dto/most-selling-item.dto";

export interface OrdersRepositoryInterface {
    getTotalOrders(store_id: string, branch_ids: string[], search_period: SearchPeriodType): Promise<MetricResponseDto>;
    getTotalCustomers(store_id: string, branch_ids: string[], search_period: SearchPeriodType): Promise<MetricResponseDto>;
    getMostSellingItems(store_id: string, branch_ids: string[], search_period: SearchPeriodType, limit?: number): Promise<MostSellingItemDto[]>;
}