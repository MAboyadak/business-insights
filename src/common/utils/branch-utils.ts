export class BranchUtils {
    /**
     * Normalizes branch IDs and generates the SQL condition and parameters
     * @param branch_ids - Array of branch IDs to filter by
     * @returns Object containing the SQL condition and normalized branch IDs
     */
    static generateBranchCondition(branch_ids: string[]): {
        condition: string;
        normalizedBranchIds: string[];
    } {
        // Normalize branch_ids to a safe array
        const normalizedBranchIds: string[] = Array.isArray(branch_ids)
            ? branch_ids.filter((id) => id !== undefined && id !== null && id !== '')
            : [];
        
        const branchPlaceholders = normalizedBranchIds.map(() => '?').join(', ');
        const condition = normalizedBranchIds.length > 0 ? `AND branch_id IN (${branchPlaceholders})` : '';

        return {
            condition,
            normalizedBranchIds,
        };
    }

    /**
     * Builds the complete parameters array for SQL queries including branch IDs
     * @param store_id - Store ID
     * @param normalizedBranchIds - Normalized branch IDs array
     * @param start_date - Start date for the query
     * @param end_date - End date for the query
     * @returns Array of parameters in the correct order for SQL queries
     */
    static buildQueryParams(
        store_id: string,
        normalizedBranchIds: string[],
        start_date: string,
        end_date: string
    ): string[] {
        return normalizedBranchIds.length > 0
            ? [store_id, ...normalizedBranchIds, start_date, end_date]
            : [store_id, start_date, end_date];
    }
} 