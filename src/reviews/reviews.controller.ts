import { Controller, Post, Body, HttpCode } from "@nestjs/common"; 
import { ReviewsService } from './reviews.service';
import { ReviewsFeedbackResponseDto } from "@/common/dto/reviews-feedback-response.dto";
import { MetricRequestDto } from "@/common/dto/metric-request.dto";

@Controller('reviews')
export class ReviewsController {
    constructor(private readonly reviewsService: ReviewsService) {}

    @Post('feedback')
    @HttpCode(200)
    getFeedbackMetrics(@Body() metricRequestDto: MetricRequestDto): Promise<ReviewsFeedbackResponseDto[]> {
        return this.reviewsService.getFeedbackMetrics(metricRequestDto);
    }
}
