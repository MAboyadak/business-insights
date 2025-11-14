import { IsNumber, IsString } from "class-validator";

export class ReviewsFeedbackResponseDto {
    @IsString()
    start_date: string;

    @IsString()
    end_date: string;

    @IsNumber()
    unresolved_bad_reviews_count: number;

    @IsNumber()
    average_rating: number;

    @IsNumber()
    resolved_reviews_count: number;

    @IsNumber()
    total_bad_reviews_count: number;

    @IsNumber()
    resolution_rate_benchmark: number;
}
