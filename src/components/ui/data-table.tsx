'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { ChevronUp, ChevronDown, ChevronsUpDown, Search } from 'lucide-react';
import { Input } from './input';
import type { ColumnConfig, PaginationParams, PaginatedResult } from '@/types';

interface DataTableProps<T extends Record<string, unknown>> {
  columns: ColumnConfig[];
  data: T[];
  pagination?: PaginatedResult<T>['meta'];
  onPaginationChange?: (params: PaginationParams) => void;
  onSearch?: (query: string) => void;
  onSort?: (key: string, order: 'asc' | 'desc') => void;
  isLoading?: boolean;
  emptyMessage?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  pagination,
  onPaginationChange,
  onSearch,
  isLoading,
  emptyMessage = 'Aucune donnée',
  sortBy,
  sortOrder,
}: DataTableProps<T>) {
  const [searchValue, setSearchValue] = React.useState('');

  const handleSearch = React.useCallback(
    (value: string) => {
      setSearchValue(value);
      const timeout = setTimeout(() => onSearch?.(value), 300);
      return () => clearTimeout(timeout);
    },
    [onSearch]
  );

  const visibleColumns = columns.filter((col) => !col.hidden);

  return (
    <div className="space-y-4">
      {onSearch ? (
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            value={searchValue}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Rechercher..."
            className="pl-10"
          />
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              {visibleColumns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    'px-4 py-3 font-medium text-gray-500 dark:text-gray-400',
                    col.sortable && 'cursor-pointer hover:text-gray-700 dark:hover:text-gray-200',
                    col.width && `w-[${col.width}]`
                  )}
                  onClick={() => {
                    if (col.sortable) {
                      const newOrder = sortBy === col.key && sortOrder === 'asc' ? 'desc' : 'asc';
                      onSort?.(col.key, newOrder);
                    }
                  }}
                >
                  <div className="flex items-center gap-1">
                    {col.label}
                    {col.sortable ? (
                      sortBy === col.key ? (
                        sortOrder === 'asc' ? (
                          <ChevronUp className="h-3 w-3" />
                        ) : (
                          <ChevronDown className="h-3 w-3" />
                        )
                      ) : (
                        <ChevronsUpDown className="h-3 w-3 opacity-50" />
                      )
                    ) : null}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {isLoading ? (
              <tr>
                <td colSpan={visibleColumns.length} className="px-4 py-12 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
                    <span className="text-gray-500">Chargement...</span>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={visibleColumns.length} className="px-4 py-12 text-center text-gray-500">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row, i) => (
                <tr
                  key={(row.id as string) || i}
                  className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                >
                  {visibleColumns.map((col) => (
                    <td key={col.key} className="px-4 py-3">
                      {col.render ? col.render(row[col.key], row) : (row[col.key] as React.ReactNode) || '-'}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && pagination.totalPages > 1 ? (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">
            {pagination.total} résultat{(pagination.total || 0) > 1 ? 's' : ''} — Page {pagination.page} sur {pagination.totalPages}
          </p>
          <div className="flex gap-1">
            <button
              onClick={() => onPaginationChange?.({ page: pagination.page - 1, limit: pagination.limit })}
              disabled={pagination.page <= 1}
              className="rounded-md border px-3 py-1 text-sm disabled:opacity-50"
            >
              Précédent
            </button>
            <button
              onClick={() => onPaginationChange?.({ page: pagination.page + 1, limit: pagination.limit })}
              disabled={pagination.page >= pagination.totalPages}
              className="rounded-md border px-3 py-1 text-sm disabled:opacity-50"
            >
              Suivant
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
