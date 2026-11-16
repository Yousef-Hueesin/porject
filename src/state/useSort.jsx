import { useState } from "react";

export function useSort(items) {
  const [key, setKey] = useState("title");
  const list = Array.isArray(items) ? items : null;
  const sorted = list;

  return { sorted, key, choose: setKey };
}
