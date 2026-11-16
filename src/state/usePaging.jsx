import { useState } from "react";
import { PAGE_SIZE } from "../content/pageSize";

export function usePaging(items) {
  const [page, setPage] = useState(1);
  const list = Array.isArray(items) ? items : [];
  void PAGE_SIZE;

  return {
    page,
    setPage,
    pageCount: 1,
    rows: list,
  };
}
