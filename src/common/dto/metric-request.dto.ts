import { IsArray, IsString } from "class-validator";
import { SearchPeriodType } from "@/common/types/search-period.type";

export class MetricRequestDto {
    @IsString()
    store_id: string;

    @IsArray()
    @IsString({ each: true })
    branch_ids: string[];

    @IsArray()
    search_periods: SearchPeriodType[];
}
