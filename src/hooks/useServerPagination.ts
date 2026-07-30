import { useCallback, useEffect, useState } from "react";

export const DEFAULT_PAGE_SIZE = 10;

export function useServerPagination(pageSize = DEFAULT_PAGE_SIZE) {
  const [page, setPage] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [q, setQ] = useState("");
  const limit = pageSize;
  const offset = page * pageSize;

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const next = searchInput.trim();
      setQ((prev) => {
        if (prev !== next) {
          setPage(0);
        }
        return next;
      });
    }, 300);
    return () => window.clearTimeout(handle);
  }, [searchInput]);

  const reset = useCallback(() => {
    setPage(0);
    setSearchInput("");
    setQ("");
  }, []);

  return { page, setPage, limit, offset, reset, pageSize, searchInput, setSearchInput, q };
}
