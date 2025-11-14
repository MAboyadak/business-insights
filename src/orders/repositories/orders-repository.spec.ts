import { Test, TestingModule } from '@nestjs/testing';
import { MysqlOrdersRepository } from './mysql-orders.repository';
import { Mysql2Service } from '@/database/mysql/mysql.service';
import { SearchPeriodType } from '@/common/types/search-period.type';

describe('MysqlOrdersRepository', () => {
  let repository: MysqlOrdersRepository;
  let mysqlService: jest.Mocked<Mysql2Service>;

  const mockMysqlService = {
    query: jest.fn(),
    execute: jest.fn(),
  } as any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MysqlOrdersRepository,
        {
          provide: Mysql2Service,
          useValue: mockMysqlService,
        },
      ],
    }).compile();

    repository = module.get<MysqlOrdersRepository>(MysqlOrdersRepository);
    mysqlService = module.get(Mysql2Service);

    jest.clearAllMocks();
  });

  describe('getTotalOrders', () => {
    it('should return total orders count', async () => {
      mockMysqlService.query.mockResolvedValue([{ value: 250 }]);

      const result = await repository.getTotalOrders('store-123', ['branch-1'], {
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
      });

      expect(result.value).toBe(250);
      expect(mysqlService.query).toHaveBeenCalled();
    });

    it('should return 0 when no orders found', async () => {
      mockMysqlService.query.mockResolvedValue([{ value: 0 }]);

      const result = await repository.getTotalOrders('store-123', ['branch-1'], {
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
      });

      expect(result.value).toBe(0);
    });
  });

  describe('getTotalCustomers', () => {
    it('should return distinct customer count', async () => {
      mockMysqlService.query.mockResolvedValue([{ value: 180 }]);

      const result = await repository.getTotalCustomers('store-123', ['branch-1'], {
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
      });

      expect(result.value).toBe(180);
    });
  });

  describe('getMostSellingItems', () => {
    it('should return most selling items with limit', async () => {
      const mockData = [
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

      mockMysqlService.query.mockResolvedValue(mockData);

      const result = await repository.getMostSellingItems('store-123', ['branch-1'], {
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
      }, 5);

      expect(result).toHaveLength(2);
      expect(result[0].item_id).toBe('item-1');
      expect(result[0].total_orders).toBe(50);
    });

    it('should return empty array when no items found', async () => {
      mockMysqlService.query.mockResolvedValue([]);

      const result = await repository.getMostSellingItems('store-123', ['branch-1'], {
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-01-31T23:59:59Z',
      }, 5);

      expect(result).toEqual([]);
    });
  });
});

