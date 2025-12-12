"use client";

import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

type AnimatedNumberProps = Omit<
  React.ComponentPropsWithoutRef<"span">,
  "children"
> & {
  value: number;
  durationMs?: number;
  format?: (value: number) => string;
};

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function prefersReducedMotion() {
  if (typeof window === "undefined") return true;
  return window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
}

export function AnimatedNumber({
  value,
  durationMs = 900,
  format = (v) => v.toLocaleString(),
  className,
  ...props
}: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState<number>(value);

  const rafIdRef = useRef<number | null>(null);
  const displayValueRef = useRef<number>(value);
  const toValueRef = useRef<number>(value);

  useEffect(() => {
    toValueRef.current = value;

    if (durationMs <= 0 || prefersReducedMotion()) {
      if (rafIdRef.current != null) cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
      displayValueRef.current = value;
      setDisplayValue(value);
      return;
    }

    const from = displayValueRef.current;
    const to = value;
    if (from === to) return;

    if (rafIdRef.current != null) cancelAnimationFrame(rafIdRef.current);

    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      const eased = easeOutCubic(t);
      const next = Math.round(from + (to - from) * eased);

      displayValueRef.current = next;
      setDisplayValue(next);

      if (t < 1 && toValueRef.current === to) {
        rafIdRef.current = requestAnimationFrame(tick);
      } else {
        rafIdRef.current = null;
        displayValueRef.current = to;
        setDisplayValue(to);
      }
    };

    rafIdRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafIdRef.current != null) cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    };
  }, [value, durationMs]);

  return (
    <span className={cn("tabular-nums", className)} {...props}>
      {format(displayValue)}
    </span>
  );
}





