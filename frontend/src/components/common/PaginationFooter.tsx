import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';

interface PaginationFooterProps {
  count: number;
  currentItemsCount: number;
  nextUrl: string | null;
  previousUrl: string | null;
  loading?: boolean;
  onPageChange: (url: string) => void;
}

export const PaginationFooter: React.FC<PaginationFooterProps> = ({
  count,
  currentItemsCount,
  nextUrl,
  previousUrl,
  loading = false,
  onPageChange,
}) => {
  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-6 py-3.5 sm:flex-row">
      <p className="text-xs text-slate-600">
        Showing <span className="font-semibold text-slate-900">{currentItemsCount}</span> of{' '}
        <span className="font-semibold text-slate-900">{count}</span> total records
      </p>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={!previousUrl || loading}
          onClick={() => previousUrl && onPageChange(previousUrl)}
          icon={<ChevronLeft className="h-4 w-4" />}
        >
          Previous
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={!nextUrl || loading}
          onClick={() => nextUrl && onPageChange(nextUrl)}
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
