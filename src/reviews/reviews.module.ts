import { Module } from '@nestjs/common';
import { ReviewsController } from './reviews.controller';
import { ReviewsService } from './reviews.service';
import { MysqlReviewsRepository } from '@/reviews/repositories/mysql-reviews.repository';

@Module({
    controllers: [ReviewsController],
    providers: [
        ReviewsService,
        {
            provide: 'ReviewsRepo',
            useClass: MysqlReviewsRepository,
        },
    ]
})
export class ReviewsModule {}
