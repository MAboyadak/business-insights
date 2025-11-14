import { MetricResponseDto } from '@/common/dto/metric-response.dto';
import { TopBranchDto } from '@/common/dto/top-branch.dto';
import { SearchPeriodType } from '@/common/types/search-period.type';

export interface SalesRepositoryInterface {
    getNetSales(store_id: string, branch_ids: string[], search_period: SearchPeriodType): Promise<MetricResponseDto>;
    getAvgTicketSize(store_id: string, branch_ids: string[], search_period: SearchPeriodType): Promise<MetricResponseDto>;
    getTotalSales(store_id: string, branch_ids: string[], search_period: SearchPeriodType): Promise<MetricResponseDto>;
    getTopBranches(store_id: string, branch_ids: string[], search_period: SearchPeriodType): Promise<TopBranchDto[]>;
}