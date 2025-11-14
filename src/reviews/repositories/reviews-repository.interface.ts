import { SearchPeriodType } from "@/common/types/search-period.type";
import { ReviewsFeedbackResponseDto } from "@/common/dto/reviews-feedback-response.dto";

export interface ReviewsRepositoryInterface {
    getFeedbackMetrics(
        store_id: string, 
        branch_ids: string[], 
        search_period: SearchPeriodType
    ): Promise<ReviewsFeedbackResponseDto>;
}
