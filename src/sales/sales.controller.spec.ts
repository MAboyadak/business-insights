import { Test, TestingModule } from '@nestjs/testing';
import { SalesController } from './sales.controller';
import { SalesService } from './sales.service';
import { MetricRequestDto } from '@/common/dto/metric-request.dto';
import { DateRangeMetricRequestDto } from '@/common/dto/date-range-metric-request.dto';

describe('SalesController', () => {
  let controller: SalesController;
  let service: jest.Mocked<SalesService>;

  const mockSalesService = {
    getNetSales: jest.fn(),
    getAvgTicketSize: jest.fn(),
    getTotalSales: jest.fn(),
    getTopBranches: jest.fn(),
  } as any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SalesController],
      providers: [
        {
          provide: SalesService,
          useValue: mockSalesService,
        },
      ],
    }).compile();

    controller = module.get<SalesController>(SalesController);
    service = module.get(SalesService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('calculateNetSales', () => {
    it('should call service and return net sales', async () => {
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
          value: 50000,
          start_date: '2024-01-01T00:00:00Z',
          end_date: '2024-01-31T23:59:59Z',
        },
      ];

      mockSalesService.getNetSales.mockResolvedValue(expectedResult);

      const result = await controller.calculateNetSales(metricRequest);

      expect(result).toEqual(expectedResult);
      expect(service.getNetSales).toHaveBeenCalledWith(metricRequest);
    });
  });

  describe('calculateAvgTicketSize', () => {
    it('should call service and return average ticket size', async () => {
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
          value: 45.5,
          start_date: '2024-01-01T00:00:00Z',
          end_date: '2024-01-31T23:59:59Z',
        },
      ];

      mockSalesService.getAvgTicketSize.mockResolvedValue(expectedResult);

      const result = await controller.calculateAvgTicketSize(metricRequest);

      expect(result).toEqual(expectedResult);
      expect(service.getAvgTicketSize).toHaveBeenCalledWith(metricRequest);
    });
  });

  describe('calculateTotalSales', () => {
    it('should call service and return total sales', async () => {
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
          value: 100000,
          start_date: '2024-01-01T00:00:00Z',
          end_date: '2024-01-31T23:59:59Z',
        },
      ];

      mockSalesService.getTotalSales.mockResolvedValue(expectedResult);

      const result = await controller.calculateTotalSales(metricRequest);

      expect(result).toEqual(expectedResult);
      expect(service.getTotalSales).toHaveBeenCalledWith(metricRequest);
    });
  });

  describe('listTopBranches', () => {
    it('should call service and return top branches', async () => {
      const requestDto: DateRangeMetricRequestDto = {
        store_id: 'store-123',
        branch_ids: ['branch-1', 'branch-2'],
        search_period: {
          start_date: '2024-01-01T00:00:00Z',
          end_date: '2024-01-31T23:59:59Z',
        },
      };

      const expectedResult = [
        {
          branch_id: 'branch-1',
          branch_name: 'Branch 1',
          branch_name_ar: 'الفرع 1',
          total_sales: 50000,
          total_orders: 250,
        },
      ];

      mockSalesService.getTopBranches.mockResolvedValue(expectedResult);

      const result = await controller.listTopBranches(requestDto);

      expect(result).toEqual(expectedResult);
      expect(service.getTopBranches).toHaveBeenCalledWith(requestDto);
    });
  });
});

