import { Controller, Post, Body, HttpCode, Query } from "@nestjs/common"; 
import { OrdersService} from './orders.service';
import { MetricResponseDto } from "@/common/dto/metric-response.dto";
import { MetricRequestDto } from "@/common/dto/metric-request.dto";
import { DateRangeMetricRequestDto } from "@/common/dto/date-range-metric-request.dto";
import { MostSellingItemDto } from "@/common/dto/most-selling-item.dto";

@Controller('orders')
export class OrdersController {
    constructor(private readonly ordersService: OrdersService) {}

    @Post('total-orders')
    @HttpCode(200)
    calculateTotalOrders(@Body() metricRequestDto: MetricRequestDto): Promise<MetricResponseDto[]> {
        return this.ordersService.getTotalOrders(metricRequestDto);
    }

    @Post('total-customers')
    @HttpCode(200)
    calculateTotalCustomers(@Body() metricRequestDto: MetricRequestDto): Promise<MetricResponseDto[]> {
        return this.ordersService.getTotalCustomers(metricRequestDto);
    }

    @Post('most-selling-items')
    @HttpCode(200)
    getMostSellingItems(@Body() requestDto: DateRangeMetricRequestDto): Promise<MostSellingItemDto[]> {
        return this.ordersService.getMostSellingItems(requestDto);
    }
}