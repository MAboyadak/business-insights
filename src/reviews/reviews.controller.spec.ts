import { Test, TestingModule } from '@nestjs/testing';
import { ReviewsController } from './reviews.controller';
import { ReviewsService } from './reviews.service';
import { MetricRequestDto } from '@/common/dto/metric-request.dto';

describe('ReviewsController', () => {
  let controller: ReviewsController;
  let service: jest.Mocked<ReviewsService>;

  const mockReviewsService = {
    getFeedbackMetrics: jest.fn(),
  } as any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReviewsController],
      providers: [
        {
          provide: ReviewsService,
          useValue: mockReviewsService,
        },
      ],
    }).compile();

    controller = module.get<ReviewsController>(ReviewsController);
    service = module.get(ReviewsService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getFeedbackMetrics', () => {
    it('should call service and return feedback metrics', async () => {
      const metricRequest: MetricRequestDto = {
        store_id: 'store-123',
        branch_ids: ['branch-1'],
        search_periods: [
          {
            start_date: '2024-01-01T00:00:00Z',
            end_date: '2024-01-31T23:59:59Z',
          },
        ],
      };

      const expectedResult = [
        {
          start_date: '2024-01-01T00:00:00Z',
          end_date: '2024-01-31T23:59:59Z',
          unresolved_bad_reviews_count: 5,
          average_rating: 4.2,
          resolved_reviews_count: 10,
          total_bad_reviews_count: 15,
          resolution_rate_benchmark: 0.75,
        },
      ];

      mockReviewsService.getFeedbackMetrics.mockResolvedValue(expectedResult);

      const result = await controller.getFeedbackMetrics(metricRequest);

      expect(result).toEqual(expectedResult);
      expect(service.getFeedbackMetrics).toHaveBeenCalledWith(metricRequest);
    });
  });
});

