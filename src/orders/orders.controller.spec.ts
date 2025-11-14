import { Test, TestingModule } from '@nestjs/testing';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { MetricRequestDto } from '@/common/dto/metric-request.dto';
import { DateRangeMetricRequestDto } from '@/common/dto/date-range-metric-request.dto';

describe('OrdersController', () => {
  let controller: OrdersController;
  let service: jest.Mocked<OrdersService>;

  const mockOrdersService = {
    getTotalOrders: jest.fn(),
    getTotalCustomers: jest.fn(),
    getMostSellingItems: jest.fn(),
  } as any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrdersController],
      providers: [
        {
          provide: OrdersService,
          useValue: mockOrdersService,
        },
      ],
    }).compile();

    controller = module.get<OrdersController>(OrdersController);
    service = module.get(OrdersService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('calculateTotalOrders', () => {
    it('should call service and return total orders', async () => {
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
          value: 250,
          start_date: '2024-01-01T00:00:00Z',
          end_date: '2024-01-31T23:59:59Z',
        },
      ];

      mockOrdersService.getTotalOrders.mockResolvedValue(expectedResult);

      const result = await controller.calculateTotalOrders(metricRequest);

      expect(result).toEqual(expectedResult);
      expect(service.getTotalOrders).toHaveBeenCalledWith(metricRequest);
    });
  });

  describe('calculateTotalCustomers', () => {
    it('should call service and return total customers', async () => {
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
          value: 180,
          start_date: '2024-01-01T00:00:00Z',
          end_date: '2024-01-31T23:59:59Z',
        },
      ];

      mockOrdersService.getTotalCustomers.mockResolvedValue(expectedResult);

      const result = await controller.calculateTotalCustomers(metricRequest);

      expect(result).toEqual(expectedResult);
      expect(service.getTotalCustomers).toHaveBeenCalledWith(metricRequest);
    });
  });

  describe('getMostSellingItems', () => {
    it('should call service and return most selling items', async () => {
      const requestDto: DateRangeMetricRequestDto = {
        store_id: 'store-123',
        branch_ids: ['branch-1'],
        search_period: {
          start_date: '2024-01-01T00:00:00Z',
          end_date: '2024-01-31T23:59:59Z',
        },
      };

      const expectedResult = [
        {
          item_id: 'item-1',
          item_name: 'Product 1',
          item_name_ar: 'المنتج 1',
          total_orders: 50,
        },
      ];

      mockOrdersService.getMostSellingItems.mockResolvedValue(expectedResult);

      const result = await controller.getMostSellingItems(requestDto);

      expect(result).toEqual(expectedResult);
      expect(service.getMostSellingItems).toHaveBeenCalledWith(requestDto);
    });
  });
});

