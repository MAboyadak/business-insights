import { Test, TestingModule } from '@nestjs/testing';
import { InternalServerErrorException } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { ReviewsRepositoryInterface } from './repositories/reviews-repository.interface';
import { LoggerService } from '@/logger/logger.service';
import { MetricRequestDto } from '@/common/dto/metric-request.dto';
import { ReviewsFeedbackResponseDto } from '@/common/dto/reviews-feedback-response.dto';

describe('ReviewsService', () => {
  let service: ReviewsService;
  let repository: jest.Mocked<ReviewsRepositoryInterface>;
  let logger: jest.Mocked<LoggerService>;

  const mockRepository: jest.Mocked<ReviewsRepositoryInterface> = {
    getFeedbackMetrics: jest.fn(),
  };

  const mockLogger: jest.Mocked<LoggerService> = {
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  } as any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReviewsService,
        {
          provide: 'ReviewsRepo',
          useValue: mockRepository,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<ReviewsService>(ReviewsService);
    repository = module.get('ReviewsRepo');
    logger = module.get<LoggerService>(LoggerService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getFeedbackMetrics', () => {
    it('should return feedback metrics for multiple periods', async () => {
      const metricRequest: MetricRequestDto = {
        store_id: 'store-123',
        branch_ids: ['branch-1'],
        search_periods: [
          {
            start_date: '2024-01-01T00:00:00Z',
            end_date: '2024-01-31T23:59:59Z',
          },
          {
            start_date: '2024-02-01T00:00:00Z',
            end_date: '2024-02-29T23:59:59Z',
          },
        ],
      };

      const mockResponse1: ReviewsFeedbackResponseDto = {
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
        unresolved_bad_reviews_count: 5,
        average_rating: 4.2,
        resolved_reviews_count: 10,
        total_bad_reviews_count: 15,
        resolution_rate_benchmark: 0.75,
      };

      const mockResponse2: ReviewsFeedbackResponseDto = {
        start_date: '2024-02-01T00:00:00Z',
        end_date: '2024-02-29T23:59:59Z',
        unresolved_bad_reviews_count: 3,
        average_rating: 4.5,
        resolved_reviews_count: 8,
        total_bad_reviews_count: 11,
        resolution_rate_benchmark: 0.80,
      };

      repository.getFeedbackMetrics
        .mockResolvedValueOnce(mockResponse1)
        .mockResolvedValueOnce(mockResponse2);

      const result = await service.getFeedbackMetrics(metricRequest);

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual(mockResponse1);
      expect(result[1]).toEqual(mockResponse2);
      expect(repository.getFeedbackMetrics).toHaveBeenCalledTimes(2);
    });

    it('should handle repository errors', async () => {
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

      const error = new Error('Database connection failed');
      repository.getFeedbackMetrics.mockRejectedValue(error);

      await expect(service.getFeedbackMetrics(metricRequest)).rejects.toThrow(
        InternalServerErrorException,
      );

      expect(logger.error).toHaveBeenCalledWith(
        'Failed to get feedback metrics',
        expect.objectContaining({
          service: 'ReviewsService',
        }),
      );
    });
  });
});

