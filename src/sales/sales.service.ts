import { Inject, Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { SalesRepositoryInterface } from './repositories/sales-repository.interface';
import { MetricResponseDto } from '@/common/dto/metric-response.dto';
import { MetricRequestDto } from '@/common/dto/metric-request.dto';
import { TopBranchDto } from '@/common/dto/top-branch.dto';
import { DateRangeMetricRequestDto } from '@/common/dto/date-range-metric-request.dto';
import { LoggerService } from '@/logger/logger.service';

@Injectable()
export class SalesService{
    
    constructor(
        @Inject('SalesRepo') private readonly salesRepository: SalesRepositoryInterface,
        private readonly logger: LoggerService
    ){}
    
    async getNetSales(metricRequestDto: MetricRequestDto): Promise<MetricResponseDto[]>  {
        try {
            const promises = metricRequestDto.search_periods.map(search_period =>
                this.salesRepository.getNetSales(
                    metricRequestDto.store_id,
                    metricRequestDto.branch_ids,
                    search_period
                )
            );
            
            return await Promise.all(promises);
        } catch (error) {
            this.logger.error('Failed to get net sales', {
                service: 'SalesService',
                action: 'getNetSales',
                store_id: metricRequestDto.store_id,
                branch_count: metricRequestDto.branch_ids?.length || 0,
                periods_count: metricRequestDto.search_periods?.length || 0,
                error: error
            });
            
            throw new InternalServerErrorException('Unable to fetch net sales data: ' + error.message);
        }
    }

    async getAvgTicketSize(metricRequestDto: MetricRequestDto): Promise<MetricResponseDto[]>  {
        try {
            const promises = metricRequestDto.search_periods.map(search_period =>
                this.salesRepository.getAvgTicketSize(
                    metricRequestDto.store_id,
                    metricRequestDto.branch_ids,
                    search_period
                )
            );
            
            return await Promise.all(promises);
        } catch (error) {
            this.logger.error('Failed to get average ticket size', {
                service: 'SalesService',
                action: 'getAvgTicketSize',
                store_id: metricRequestDto.store_id,
                branch_count: metricRequestDto.branch_ids?.length || 0,
                periods_count: metricRequestDto.search_periods?.length || 0,
                error: error
            });
            
            throw new InternalServerErrorException('Unable to fetch average ticket size data: ' + error.message);
        }
    }

    async getTotalSales(metricRequestDto: MetricRequestDto): Promise<MetricResponseDto[]> {
        try {
            const promises = metricRequestDto.search_periods.map(search_period =>
                this.salesRepository.getTotalSales(
                    metricRequestDto.store_id,
                    metricRequestDto.branch_ids,
                    search_period
                )
            );
            
            return await Promise.all(promises);
        } catch (error) {
            this.logger.error('Failed to get total sales', {
                service: 'SalesService',
                action: 'getTotalSales',
                store_id: metricRequestDto.store_id,
                branch_count: metricRequestDto.branch_ids?.length || 0,
                periods_count: metricRequestDto.search_periods?.length || 0,
                error: error
            });
            
            throw new InternalServerErrorException('Unable to fetch total sales data: ' + error.message);
        }
    }

    async getTopBranches(requestDto: DateRangeMetricRequestDto): Promise<TopBranchDto[]> {
        try {
            this.logger.log('Getting top branches', {
                service: 'SalesService',
                action: 'getTopBranches',
                store_id: requestDto.store_id,
                branch_count: requestDto.branch_ids?.length || 0
            });
            
            return await this.salesRepository.getTopBranches(
                requestDto.store_id,
                requestDto.branch_ids,
                requestDto.search_period
            );
        } catch (error) {
            this.logger.error('Failed to get top branches', {
                service: 'SalesService',
                action: 'getTopBranches',
                store_id: requestDto.store_id,
                branch_count: requestDto.branch_ids?.length || 0,
                error: error
            });
            
            throw new InternalServerErrorException('Unable to fetch top branches data: ' + error.message);
        }
    }
}