import { Test, TestingModule } from '@nestjs/testing';
import { MysqlSalesRepository } from './mysql-sales.repository';
import { Mysql2Service } from '@/database/mysql/mysql.service';
import { SearchPeriodType } from '@/common/types/search-period.type';

describe('MysqlSalesRepository', () => {
  let repository: MysqlSalesRepository;
  let mysqlService: jest.Mocked<Mysql2Service>;

  const mockMysqlService = {
    query: jest.fn(),
    execute: jest.fn(),
  } as any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MysqlSalesRepository,
        {
          provide: Mysql2Service,
          useValue: mockMysqlService,
        },
      ],
    }).compile();

    repository = module.get<MysqlSalesRepository>(MysqlSalesRepository);
    mysqlService = module.get(Mysql2Service);

    jest.clearAllMocks();
  });

  describe('getNetSales', () => {
    it('should return net sales for given parameters', async () => {
      const storeId = 'store-123';
      const branchIds = ['branch-1', 'branch-2'];
      const searchPeriod: SearchPeriodType = {
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
      };

      mockMysqlService.query.mockResolvedValue([{ value: 50000.50 }]);

      const result = await repository.getNetSales(storeId, branchIds, searchPeriod);

      expect(result.value).toBe(50000.50);
      expect(result.start_date).toBe(searchPeriod.start_date);
      expect(result.end_date).toBe(searchPeriod.end_date);
      expect(mysqlService.query).toHaveBeenCalled();
    });

    it('should return 0 when no data found', async () => {
      mockMysqlService.query.mockResolvedValue([{ value: null }]);

      const result = await repository.getNetSales('store-123', ['branch-1'], {
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
      });

      expect(result.value).toBe(0);
    });

    it('should handle empty branch_ids array', async () => {
      mockMysqlService.query.mockResolvedValue([{ value: 30000 }]);

      const result = await repository.getNetSales('store-123', [], {
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
      });

      expect(result.value).toBe(30000);
    });
  });

  describe('getAvgTicketSize', () => {
    it('should return average ticket size', async () => {
      mockMysqlService.query.mockResolvedValue([{ value: 45.75 }]);

      const result = await repository.getAvgTicketSize('store-123', ['branch-1'], {
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
      });

      expect(result.value).toBe(45.75);
    });

    it('should return 0 when no orders found', async () => {
      mockMysqlService.query.mockResolvedValue([{ value: 0 }]);

      const result = await repository.getAvgTicketSize('store-123', ['branch-1'], {
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
      });

      expect(result.value).toBe(0);
    });
  });

  describe('getTotalSales', () => {
    it('should return total sales', async () => {
      mockMysqlService.query.mockResolvedValue([{ value: 100000 }]);

      const result = await repository.getTotalSales('store-123', ['branch-1'], {
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
      });

      expect(result.value).toBe(100000);
    });
  });

  describe('getTopBranches', () => {
    it('should return top branches with default limit', async () => {
      const mockData = [
        {
          branch_id: 'branch-1',
          branch_name: 'Branch 1',
          branch_name_ar: 'الفرع 1',
          total_sales: 50000,
          total_orders: 250,
        },
        {
          branch_id: 'branch-2',
          branch_name: 'Branch 2',
          branch_name_ar: 'الفرع 2',
          total_sales: 30000,
          total_orders: 150,
        },
      ];

      mockMysqlService.query.mockResolvedValue(mockData);

      const result = await repository.getTopBranches('store-123', ['branch-1', 'branch-2'], {
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
      });

      expect(result).toHaveLength(2);
      expect(result[0].branch_id).toBe('branch-1');
      expect(result[0].total_sales).toBe(50000);
    });

    it('should return empty array when no data', async () => {
      mockMysqlService.query.mockResolvedValue([]);

      const result = await repository.getTopBranches('store-123', ['branch-1'], {
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
      });

      expect(result).toEqual([]);
    });
  });
});

