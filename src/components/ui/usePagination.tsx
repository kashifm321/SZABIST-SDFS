'use client';

import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function usePagination<T>(rows: readonly T[], filterKey: string | number | null, initialSize = 10) {
  const pager = useRef<HTMLElement>(null);
  const [size, setSize] = useState(initialSize);
  const [position, setPosition] = useState({ filterKey, page: 1 });
  const count = rows.length;
  const total = Math.max(1, Math.ceil(count / size));
  const page = position.filterKey === filterKey ? Math.min(position.page, total) : 1;
  // Keep the current page valid after filtering or deleting the last row.
  if (position.filterKey !== filterKey || position.page !== page) {
    setPosition({ filterKey, page });
  }

  const offset = (page - 1) * size;
  function go(next: number) {
    setPosition({ filterKey, page: next });
    const nav = pager.current;
    if (!nav || nav.closest('[role="dialog"], .fixed')) return;
    const main = nav.closest('main');
    if (main) main.scrollTop = 0;
  }
  const first = Math.max(1, Math.min(page - 1, total - 2));
  const sizes = initialSize === 10 ? [10, 20, 50] : [initialSize, initialSize * 2, initialSize * 4];
  const controls = count > initialSize ? (
    <nav ref={pager} aria-label="Pagination" className="pager">
      <span aria-live="polite">{offset + 1}&ndash;{Math.min(offset + size, count)} of {count}</span>
      <select aria-label="Items per page" value={size} onChange={event => {
        setSize(Number(event.target.value));
        go(1);
      }}>
        {sizes.map(value => <option key={value} value={value}>{value} / page</option>)}
      </select>
      <div className="flex items-center gap-1">
        <button type="button" disabled={page === 1} aria-label="Previous page" onClick={() => go(page - 1)}><ChevronLeft size={16} /></button>
        {Array.from({ length: Math.min(3, total) }, (_, i) => first + i).map(number => (
          <button key={number} type="button" aria-current={page === number ? 'page' : undefined}
            aria-label={`Page ${number} of ${total}`} onClick={() => go(number)}>{number}</button>
        ))}
        <button type="button" disabled={page === total} aria-label="Next page" onClick={() => go(page + 1)}><ChevronRight size={16} /></button>
      </div>
    </nav>
  ) : null;

  return { items: rows.slice(offset, offset + size), offset, controls };
}
