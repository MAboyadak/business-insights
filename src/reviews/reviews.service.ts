import { Inject, Injectable, InternalServerErrorException } from "@nestjs/common";
import { ReviewsRepositoryInterface } from "./repositories/reviews-repository.interface";
import { ReviewsFeedbackResponseDto } from "@/common/dto/reviews-feedback-response.dto";
import { MetricRequestDto } from "@/common/dto/metric-request.dto";
import { LoggerService } from "@/logger/logger.service";

@Injectable()
export class ReviewsService {
    constructor(
        @Inject('ReviewsRepo') private readonly reviewsRepository: ReviewsRepositoryInterface,
        private readonly logger: LoggerService
    ) {}

    async getFeedbackMetrics(metricRequestDto: MetricRequestDto): Promise<ReviewsFeedbackResponseDto[]> {
        try {
            const promises = metricRequestDto.search_periods.map(search_period =>
                this.reviewsRepository.getFeedbackMetrics(
                    metricRequestDto.store_id,
                    metricRequestDto.branch_ids,
                    search_period
                )
            );

            return await Promise.all(promises);
        } catch (error) {
            this.logger.error('Failed to get feedback metrics', {
                service: 'ReviewsService',
                action: 'getFeedbackMetrics',
                store_id: metricRequestDto.store_id,
                branch_count: metricRequestDto.branch_ids?.length || 0,
                periods_count: metricRequestDto.search_periods?.length || 0,
                error: error
            });
            
            throw new InternalServerErrorException('Unable to fetch feedback metrics data: ' + error.message);
        }
    }
}
