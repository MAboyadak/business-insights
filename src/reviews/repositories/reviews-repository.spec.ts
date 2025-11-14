import { Test, TestingModule } from '@nestjs/testing';
import { MysqlReviewsRepository } from './mysql-reviews.repository';
import { Mysql2Service } from '@/database/mysql/mysql.service';
import { SearchPeriodType } from '@/common/types/search-period.type';

describe('MysqlReviewsRepository', () => {
  let repository: MysqlReviewsRepository;
  let mysqlService: jest.Mocked<Mysql2Service>;

  const mockMysqlService = {
    query: jest.fn(),
    execute: jest.fn(),
  } as any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MysqlReviewsRepository,
        {
          provide: Mysql2Service,
          useValue: mockMysqlService,
        },
      ],
    }).compile();

    repository = module.get<MysqlReviewsRepository>(MysqlReviewsRepository);
    mysqlService = module.get(Mysql2Service);

    jest.clearAllMocks();
  });

  describe('getFeedbackMetrics', () => {
    it('should return feedback metrics', async () => {
      const mockData = [
        {
          unresolved_bad_reviews_count: 5,
          average_rating: 4.2,
          resolved_reviews_count: 10,
          total_bad_reviews_count: 15,
          resolution_rate_benchmark: 0.75,
        },
      ];

      mockMysqlService.query.mockResolvedValue(mockData);

      const searchPeriod: SearchPeriodType = {
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
      };

      const result = await repository.getFeedbackMetrics('store-123', ['branch-1'], searchPeriod);

      expect(result.unresolved_bad_reviews_count).toBe(5);
      expect(result.average_rating).toBe(4.2);
      expect(result.resolved_reviews_count).toBe(10);
      expect(result.total_bad_reviews_count).toBe(15);
      expect(result.resolution_rate_benchmark).toBe(0.75);
      expect(result.start_date).toBe(searchPeriod.start_date);
      expect(result.end_date).toBe(searchPeriod.end_date);
    });

    it('should handle null values and return 0', async () => {
      mockMysqlService.query.mockResolvedValue([
        {
          unresolved_bad_reviews_count: null,
          average_rating: null,
          resolved_reviews_count: null,
          total_bad_reviews_count: null,
          resolution_rate_benchmark: null,
        },
      ]);

      const result = await repository.getFeedbackMetrics('store-123', ['branch-1'], {
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
      });

      expect(result.unresolved_bad_reviews_count).toBe(0);
      expect(result.average_rating).toBe(0);
      expect(result.resolved_reviews_count).toBe(0);
      expect(result.total_bad_reviews_count).toBe(0);
      expect(result.resolution_rate_benchmark).toBe(0);
    });

    it('should handle empty branch_ids', async () => {
      mockMysqlService.query.mockResolvedValue([
        {
          unresolved_bad_reviews_count: 0,
          average_rating: 0,
          resolved_reviews_count: 0,
          total_bad_reviews_count: 0,
          resolution_rate_benchmark: 0,
        },
      ]);

      const result = await repository.getFeedbackMetrics('store-123', [], {
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
      });

      expect(result).toBeDefined();
      expect(mysqlService.query).toHaveBeenCalled();
    });
  });
});

