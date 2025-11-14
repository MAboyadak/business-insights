import { Injectable } from '@nestjs/common';
import { ReviewsRepositoryInterface } from './reviews-repository.interface';
import { Mysql2Service } from '@/database/mysql/mysql.service';
import { SearchPeriodType } from '@/common/types/search-period.type';
import { BranchUtils } from '@/common/utils/branch-utils';
import { ReviewsFeedbackResponseDto } from '@/common/dto/reviews-feedback-response.dto';

@Injectable()
export class MysqlReviewsRepository implements ReviewsRepositoryInterface {
    constructor(
        private readonly mysqlService: Mysql2Service,
    ){}

    async getFeedbackMetrics(store_id: string, branch_ids: string[], search_period: SearchPeriodType): Promise<ReviewsFeedbackResponseDto> {
        const { condition: branchCondition, normalizedBranchIds } = BranchUtils.generateBranchCondition(branch_ids);

        const query = `
            SELECT 
                countIf(rating < 3 AND resolved = 0) as unresolved_bad_reviews_count,
                if(count() > 0, avgIf(toFloat64(rating), rating IS NOT NULL), 0) as average_rating,
                countIf(rating < 3 AND resolved = 1) as resolved_reviews_count,
                countIf(rating < 3) as total_bad_reviews_count,
                (
                    SELECT
                        if(countIf(r.rating < 3) > 0,
                           toFloat64(countIf(r.rating < 3 AND r.resolved = 1)) / toFloat64(countIf(r.rating < 3)),
                           0
                        )
                    FROM reviews r
                    ANY INNER JOIN stores_segmentation s_peer 
                    ON s_peer.store_id = r.store_id
                    ANY INNER JOIN (
                        SELECT zone, category, store_tier, cuisine
                        FROM stores_segmentation
                        WHERE store_id = ?
                        LIMIT 1
                    ) AS s_target
                    ON s_peer.zone       = s_target.zone
                    AND s_peer.category   = s_target.category
                    AND s_peer.store_tier = s_target.store_tier
                    AND s_peer.cuisine    = s_target.cuisine
                    AND s_peer.store_id != s_target.store_id
                    AND r.review_date >= toDateTime(?)
                    AND r.review_date < toDateTime(?)
                ) AS resolution_rate_benchmark
            FROM reviews
            WHERE store_id = ?
            ${branchCondition}
            AND review_date >= toDateTime(?)
            AND review_date < toDateTime(?)
        `;

        const baseParamsForBenchmark = [
            store_id, // s_target.store_id
            search_period.start_date, // benchmark start
            search_period.end_date // benchmark end
        ];

        const mainParams = BranchUtils.buildQueryParams(
            store_id,
            normalizedBranchIds,
            search_period.start_date,
            search_period.end_date
        );

        const params = [...baseParamsForBenchmark, ...mainParams];

        const result = await this.mysqlService.query(query, params);
        const row = result?.[0];

        const response: ReviewsFeedbackResponseDto = {
            start_date: search_period.start_date,
            end_date: search_period.end_date,
            unresolved_bad_reviews_count: Number(row?.unresolved_bad_reviews_count ?? 0),
            average_rating: Number(row?.average_rating ?? 0),
            resolved_reviews_count: Number(row?.resolved_reviews_count ?? 0),
            total_bad_reviews_count: Number(row?.total_bad_reviews_count ?? 0),
            resolution_rate_benchmark: Number(row?.resolution_rate_benchmark ?? 0),
        };

        return response;
    }
}
