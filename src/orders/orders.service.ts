import { Inject, Injectable, InternalServerErrorException } from "@nestjs/common";
import { OrdersRepositoryInterface } from "./repositories/orders-repository.interface";
import { MetricResponseDto } from "@/common/dto/metric-response.dto";
import { MetricRequestDto } from "@/common/dto/metric-request.dto";
import { DateRangeMetricRequestDto } from "@/common/dto/date-range-metric-request.dto";
import { MostSellingItemDto } from "@/common/dto/most-selling-item.dto";
import { LoggerService } from "@/logger/logger.service";

@Injectable()
export class OrdersService {
    constructor(
        @Inject('OrdersRepo') private readonly ordersRepository: OrdersRepositoryInterface,
        private readonly logger: LoggerService
    ) {}

    async getTotalOrders(metricRequestDto: MetricRequestDto): Promise<MetricResponseDto[]> {
        try {
            const promises = metricRequestDto.search_periods.map(search_period =>
                this.ordersRepository.getTotalOrders(
                    metricRequestDto.store_id,
                    metricRequestDto.branch_ids,
                    search_period
                )
            );

            return await Promise.all(promises);
        } catch (error) {
            this.logger.error('Failed to get total orders', {
                service: 'OrdersService',
                action: 'getTotalOrders',
                store_id: metricRequestDto.store_id,
                branch_count: metricRequestDto.branch_ids?.length || 0,
                periods_count: metricRequestDto.search_periods?.length || 0,
                error: error
            });
            
            throw new InternalServerErrorException('Unable to fetch total orders data: ' + error.message);
        }
    }

    async getTotalCustomers(metricRequestDto: MetricRequestDto): Promise<MetricResponseDto[]> {
        try {
            const promises = metricRequestDto.search_periods.map(search_period =>
                this.ordersRepository.getTotalCustomers(
                    metricRequestDto.store_id,
                    metricRequestDto.branch_ids,
                    search_period
                )
            );

            return await Promise.all(promises);
        } catch (error) {
            this.logger.error('Failed to get total customers', {
                service: 'OrdersService',
                action: 'getTotalCustomers',
                store_id: metricRequestDto.store_id,
                branch_count: metricRequestDto.branch_ids?.length || 0,
                periods_count: metricRequestDto.search_periods?.length || 0,
                error: error
            });
            
                         throw new InternalServerErrorException('Unable to fetch total customers data: ' + error.message);
         }
     }

     async getMostSellingItems(requestDto: DateRangeMetricRequestDto, limit: number = 5): Promise<MostSellingItemDto[]> {
         try {
             return await this.ordersRepository.getMostSellingItems(
                 requestDto.store_id,
                 requestDto.branch_ids,
                 requestDto.search_period,
                 limit
             );
         } catch (error) {
             this.logger.error('Failed to get most selling items', {
                 service: 'OrdersService',
                 action: 'getMostSellingItems',
                 store_id: requestDto.store_id,
                 branch_count: requestDto.branch_ids?.length || 0,
                 limit: limit,
                 error: error
             });
             
             throw new InternalServerErrorException('Unable to fetch most selling items data: ' + error.message);
         }
     }
}