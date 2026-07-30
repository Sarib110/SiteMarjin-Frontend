import { useCallback, useState } from "react";

export const DEFAULT_PAGE_SIZE = 10;

export function useServerPagination(pageSize = DEFAULT_PAGE_SIZE) {
  const [page, setPage] = useState(0);
  const limit = pageSize;
  const offset = page * pageSize;

  const reset = useCallback(() => setPage(0), []);

  return { page, setPage, limit, offset, reset, pageSize };
}
