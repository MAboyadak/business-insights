import { IsArray, IsOptional, IsString } from 'class-validator';
import { SearchPeriodType } from '@/common/types/search-period.type';

export class DateRangeMetricRequestDto {
    @IsString()
    store_id: string;

    @IsArray()
    @IsString({ each: true })
    branch_ids: string[];

    @IsArray()
    search_period: SearchPeriodType;

    @IsOptional()
    limit: number = 5;
}


