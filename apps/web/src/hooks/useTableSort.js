"use client";

import { useMemo, useState } from "react";

export function useTableSort(rows, accessors) {
  const [sort, setSort] = useState({ key: "", dir: "" });

  const toggleSort = (key) => {
    setSort((prev) => {
      if (prev.key !== key) return { key, dir: "asc" };
      if (prev.dir === "asc") return { key, dir: "desc" };
      return { key: "", dir: "" };
    });
  };

  const sortedRows = useMemo(() => {
    const getValue = accessors?.[sort.key];
    if (!getValue) return rows || [];

    return [...(rows || [])].sort((a, b) => {
      const left = getValue(a);
      const right = getValue(b);
      const result =
        typeof left === "number" && typeof right === "number"
          ? left - right
          : String(left ?? "").localeCompare(String(right ?? ""));

      return sort.dir === "desc" ? -result : result;
    });
  }, [rows, accessors, sort]);

  return {
    sort,
    toggleSort,
    sortedRows,
    sortProps: (key) => ({
      sort: sort.key === key ? sort.dir : undefined,
      onSort: () => toggleSort(key),
    }),
  };
}
