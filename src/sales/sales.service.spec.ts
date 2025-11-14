import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { SalesService } from './sales.service';
import { SalesRepositoryInterface } from './repositories/sales-repository.interface';
import { LoggerService } from '@/logger/logger.service';
import { MetricRequestDto } from '@/common/dto/metric-request.dto';
import { DateRangeMetricRequestDto } from '@/common/dto/date-range-metric-request.dto';
import { MetricResponseDto } from '@/common/dto/metric-response.dto';
import { TopBranchDto } from '@/common/dto/top-branch.dto';

describe('SalesService', () => {
  let service: SalesService;
  let repository: jest.Mocked<SalesRepositoryInterface>;
  let logger: jest.Mocked<LoggerService>;

  const mockRepository: jest.Mocked<SalesRepositoryInterface> = {
    getNetSales: jest.fn(),
    getAvgTicketSize: jest.fn(),
    getTotalSales: jest.fn(),
    getTopBranches: jest.fn(),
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
        SalesService,
        {
          provide: 'SalesRepo',
          useValue: mockRepository,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<SalesService>(SalesService);
    repository = module.get('SalesRepo');
    logger = module.get<LoggerService>(LoggerService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getNetSales', () => {
    it('should return net sales for multiple periods', async () => {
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

      const mockResponse1: MetricResponseDto = {
        value: 10000,
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
      };

      const mockResponse2: MetricResponseDto = {
        value: 12000,
        start_date: '2024-02-01T00:00:00Z',
        end_date: '2024-02-29T23:59:59Z',
      };

      repository.getNetSales
        .mockResolvedValueOnce(mockResponse1)
        .mockResolvedValueOnce(mockResponse2);

      const result = await service.getNetSales(metricRequest);

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual(mockResponse1);
      expect(result[1]).toEqual(mockResponse2);
      expect(repository.getNetSales).toHaveBeenCalledTimes(2);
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
      repository.getNetSales.mockRejectedValue(error);

      await expect(service.getNetSales(metricRequest)).rejects.toThrow(
        InternalServerErrorException,
      );

      expect(logger.error).toHaveBeenCalledWith(
        'Failed to get net sales',
        expect.objectContaining({
          service: 'SalesService',
          action: 'getNetSales',
        }),
      );
    });
  });

  describe('getAvgTicketSize', () => {
    it('should return average ticket size', async () => {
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

      const mockResponse: MetricResponseDto = {
        value: 45.5,
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
      };

      repository.getAvgTicketSize.mockResolvedValue(mockResponse);

      const result = await service.getAvgTicketSize(metricRequest);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(mockResponse);
      expect(repository.getAvgTicketSize).toHaveBeenCalledWith(
        'store-123',
        ['branch-1'],
        metricRequest.search_periods[0],
      );
    });
  });

  describe('getTotalSales', () => {
    it('should return total sales', async () => {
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

      const mockResponse: MetricResponseDto = {
        value: 50000,
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
      };

      repository.getTotalSales.mockResolvedValue(mockResponse);

      const result = await service.getTotalSales(metricRequest);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(mockResponse);
    });
  });

  describe('getTopBranches', () => {
    it('should return top branches', async () => {
      const requestDto: DateRangeMetricRequestDto = {
        store_id: 'store-123',
        branch_ids: ['branch-1', 'branch-2'],
        search_period: {
          start_date: '2024-01-01T00:00:00Z',
          end_date: '2024-01-31T23:59:59Z',
        },
      };

      const mockResponse: TopBranchDto[] = [
        {
          branch_id: 'branch-1',
          branch_name: 'Branch 1',
          branch_name_ar: 'الفرع 1',
          total_sales: 30000,
          total_orders: 150,
        },
        {
          branch_id: 'branch-2',
          branch_name: 'Branch 2',
          branch_name_ar: 'الفرع 2',
          total_sales: 20000,
          total_orders: 100,
        },
      ];

      repository.getTopBranches.mockResolvedValue(mockResponse);

      const result = await service.getTopBranches(requestDto);

      expect(result).toEqual(mockResponse);
      expect(repository.getTopBranches).toHaveBeenCalledWith(
        'store-123',
        ['branch-1', 'branch-2'],
        requestDto.search_period,
      );
      expect(logger.log).toHaveBeenCalledWith(
        'Getting top branches',
        expect.objectContaining({
          service: 'SalesService',
        }),
      );
    });
  });
});

