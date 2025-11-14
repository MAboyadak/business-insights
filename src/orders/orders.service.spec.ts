import { Test, TestingModule } from '@nestjs/testing';
import { InternalServerErrorException } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersRepositoryInterface } from './repositories/orders-repository.interface';
import { LoggerService } from '@/logger/logger.service';
import { MetricRequestDto } from '@/common/dto/metric-request.dto';
import { DateRangeMetricRequestDto } from '@/common/dto/date-range-metric-request.dto';
import { MetricResponseDto } from '@/common/dto/metric-response.dto';
import { MostSellingItemDto } from '@/common/dto/most-selling-item.dto';

describe('OrdersService', () => {
  let service: OrdersService;
  let repository: jest.Mocked<OrdersRepositoryInterface>;
  let logger: jest.Mocked<LoggerService>;

  const mockRepository: jest.Mocked<OrdersRepositoryInterface> = {
    getTotalOrders: jest.fn(),
    getTotalCustomers: jest.fn(),
    getMostSellingItems: jest.fn(),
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
        OrdersService,
        {
          provide: 'OrdersRepo',
          useValue: mockRepository,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
    repository = module.get('OrdersRepo');
    logger = module.get<LoggerService>(LoggerService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getTotalOrders', () => {
    it('should return total orders for multiple periods', async () => {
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
        value: 250,
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
      };

      repository.getTotalOrders.mockResolvedValue(mockResponse);

      const result = await service.getTotalOrders(metricRequest);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(mockResponse);
      expect(repository.getTotalOrders).toHaveBeenCalledWith(
        'store-123',
        ['branch-1'],
        metricRequest.search_periods[0],
      );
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

      const error = new Error('Database error');
      repository.getTotalOrders.mockRejectedValue(error);

      await expect(service.getTotalOrders(metricRequest)).rejects.toThrow(
        InternalServerErrorException,
      );

      expect(logger.error).toHaveBeenCalledWith(
        'Failed to get total orders',
        expect.objectContaining({
          service: 'OrdersService',
        }),
      );
    });
  });

  describe('getTotalCustomers', () => {
    it('should return total customers', async () => {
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
        value: 180,
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
      };

      repository.getTotalCustomers.mockResolvedValue(mockResponse);

      const result = await service.getTotalCustomers(metricRequest);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(mockResponse);
    });
  });

  describe('getMostSellingItems', () => {
    it('should return most selling items with default limit', async () => {
      const requestDto: DateRangeMetricRequestDto = {
        store_id: 'store-123',
        branch_ids: ['branch-1'],
        search_period: {
          start_date: '2024-01-01T00:00:00Z',
          end_date: '2024-01-31T23:59:59Z',
        },
      };

      const mockResponse: MostSellingItemDto[] = [
        {
          item_id: 'item-1',
          item_name: 'Product 1',
          item_name_ar: 'المنتج 1',
          total_orders: 50,
        },
        {
          item_id: 'item-2',
          item_name: 'Product 2',
          item_name_ar: 'المنتج 2',
          total_orders: 40,
        },
      ];

      repository.getMostSellingItems.mockResolvedValue(mockResponse);

      const result = await service.getMostSellingItems(requestDto);

      expect(result).toEqual(mockResponse);
      expect(repository.getMostSellingItems).toHaveBeenCalledWith(
        'store-123',
        ['branch-1'],
        requestDto.search_period,
        5, // default limit
      );
    });

    it('should return most selling items with custom limit', async () => {
      const requestDto: DateRangeMetricRequestDto = {
        store_id: 'store-123',
        branch_ids: ['branch-1'],
        search_period: {
          start_date: '2024-01-01T00:00:00Z',
          end_date: '2024-01-31T23:59:59Z',
        },
      };

      repository.getMostSellingItems.mockResolvedValue([]);

      await service.getMostSellingItems(requestDto, 10);

      expect(repository.getMostSellingItems).toHaveBeenCalledWith(
        'store-123',
        ['branch-1'],
        requestDto.search_period,
        10,
      );
    });
  });
});

