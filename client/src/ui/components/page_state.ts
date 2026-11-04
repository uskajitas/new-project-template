import { useEffect, useState } from 'react';

export interface Page {
  page: number;
  size: number;
  pages: number;
  offset: number;
  setPage(page: number): void;
  setSize(size: number): void;
  slice<T>(rows: T[]): T[];
}

/** Paging state for a list: which page, how many rows, the rows of the page. */
export function usePage(total: number, start = 50): Page {
  const [size, setSize] = useState(start);
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(total / size));
  useEffect(() => {
    if (page > pages) setPage(pages);
  }, [page, pages]);
  return {
    page,
    size,
    pages,
    offset: (page - 1) * size,
    setPage,
    setSize: (next: number) => {
      setSize(next);
      setPage(1);
    },
    slice: <T,>(rows: T[]) => rows.slice((page - 1) * size, page * size),
  };
}
