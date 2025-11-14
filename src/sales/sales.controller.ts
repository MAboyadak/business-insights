import { Controller, Post, Body, HttpCode } from '@nestjs/common';
import { SalesService} from './sales.service';
import { MetricResponseDto } from '@/common/dto/metric-response.dto';
import { MetricRequestDto } from '@/common/dto/metric-request.dto';
import { TopBranchDto } from '@/common/dto/top-branch.dto';
import { DateRangeMetricRequestDto } from '@/common/dto/date-range-metric-request.dto';

@Controller('sales')
export class SalesController {

    constructor(private readonly salesService: SalesService){}

    @Post('net-sales')
    @HttpCode(200)
    calculateNetSales(@Body() metricRequestDto: MetricRequestDto): Promise<MetricResponseDto[]> {
        return this.salesService.getNetSales(metricRequestDto);
    }

    @Post('avg-ticket-size')
    @HttpCode(200)
    calculateAvgTicketSize(@Body() metricRequestDto: MetricRequestDto): Promise<MetricResponseDto[]> {
        return this.salesService.getAvgTicketSize(metricRequestDto);
    }

    @Post('total-sales')
    @HttpCode(200)
    calculateTotalSales(@Body() metricRequestDto: MetricRequestDto): Promise<MetricResponseDto[]> {
        return this.salesService.getTotalSales(metricRequestDto);
    }

    @Post('top-branches')
    @HttpCode(200)
    listTopBranches(@Body() requestDto: DateRangeMetricRequestDto): Promise<TopBranchDto[]> {
        return this.salesService.getTopBranches(requestDto);
    }

}