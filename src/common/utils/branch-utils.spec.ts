import { BranchUtils } from './branch-utils';

describe('BranchUtils', () => {
  describe('generateBranchCondition', () => {
    it('should generate condition with branch IDs', () => {
      const branchIds = ['branch-1', 'branch-2', 'branch-3'];
      const result = BranchUtils.generateBranchCondition(branchIds);

      expect(result.condition).toBe('AND branch_id IN (?, ?, ?)');
      expect(result.normalizedBranchIds).toEqual(branchIds);
    });

    it('should return empty condition for empty array', () => {
      const result = BranchUtils.generateBranchCondition([]);

      expect(result.condition).toBe('');
      expect(result.normalizedBranchIds).toEqual([]);
    });

    it('should filter out null, undefined, and empty string values', () => {
      const branchIds = ['branch-1', '', null as any, undefined as any, 'branch-2'];
      const result = BranchUtils.generateBranchCondition(branchIds);

      expect(result.condition).toBe('AND branch_id IN (?, ?)');
      expect(result.normalizedBranchIds).toEqual(['branch-1', 'branch-2']);
    });

    it('should handle non-array input', () => {
      const result = BranchUtils.generateBranchCondition(null as any);

      expect(result.condition).toBe('');
      expect(result.normalizedBranchIds).toEqual([]);
    });
  });

  describe('buildQueryParams', () => {
    it('should build params with branch IDs', () => {
      const storeId = 'store-123';
      const branchIds = ['branch-1', 'branch-2'];
      const startDate = '2024-01-01T00:00:00Z';
      const endDate = '2024-01-31T23:59:59Z';

      const result = BranchUtils.buildQueryParams(storeId, branchIds, startDate, endDate);

      expect(result).toEqual([storeId, ...branchIds, startDate, endDate]);
    });

    it('should build params without branch IDs', () => {
      const storeId = 'store-123';
      const branchIds: string[] = [];
      const startDate = '2024-01-01T00:00:00Z';
      const endDate = '2024-01-31T23:59:59Z';

      const result = BranchUtils.buildQueryParams(storeId, branchIds, startDate, endDate);

      expect(result).toEqual([storeId, startDate, endDate]);
    });
  });
});

