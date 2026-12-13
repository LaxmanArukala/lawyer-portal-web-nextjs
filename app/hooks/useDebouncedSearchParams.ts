"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

interface Options {
  key?: string;
  delay?: number;
}

/**
 * Keeps a text input in sync with one URL search param, but only writes
 * to the URL after the user stops typing for `delay` ms.
 */
export function useDebouncedSearchParams({ key = "search", delay = 500 }: Options = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlValue = searchParams.get(key) ?? "";

  const [value, setValue] = useState(urlValue);
  const [isPending, startTransition] = useTransition();

  // URL -> input (back/forward buttons, "clear filters" links)
  useEffect(() => {
    // Don't overwrite what the user is typing (e.g. a trailing space) if it already matches.
    setValue((current) => (current.trim() === urlValue ? current : urlValue));
  }, [urlValue]);

  // input -> URL, debounced; skip when nothing actually changed
  useEffect(() => {
    if (value.trim() === urlValue) return;

    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (value.trim()) params.set(key, value.trim());
      else params.delete(key);
      startTransition(() => router.replace(`?${params.toString()}`, { scroll: false }));
    }, delay);

    return () => clearTimeout(timer);
  }, [value, urlValue, searchParams, key, delay, router]);

  return { value, setValue, isPending };
}
