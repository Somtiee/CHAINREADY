import { beforeEach, describe, expect, it, vi } from "vitest";
import { RequestBudget } from "@/lib/qie/budget";
import {
  cached,
  clearQieCache,
  qieCacheSize,
  readCache,
  writeCache,
} from "@/lib/qie/cache";
import { consumeRateLimit, resetRateLimit } from "@/lib/rate-limit";

describe("QIE request controls", () => {
  beforeEach(() => {
    clearQieCache();
    resetRateLimit();
    vi.useRealTimers();
  });

  it("enforces a hard request budget", () => {
    const budget = new RequestBudget(2);
    expect(budget.take()).toBe(true);
    expect(budget.take()).toBe(true);
    expect(budget.take()).toBe(false);
    expect(budget.usedCount).toBe(2);
    expect(budget.remaining).toBe(0);
  });

  it("expires cache entries and deduplicates concurrent loaders", async () => {
    vi.useFakeTimers();
    const loader = vi.fn(async () => "value");
    const [first, second] = await Promise.all([
      cached("shared", 1_000, loader),
      cached("shared", 1_000, loader),
    ]);

    expect(first).toBe("value");
    expect(second).toBe("value");
    expect(loader).toHaveBeenCalledTimes(1);
    expect(qieCacheSize()).toBe(1);

    vi.advanceTimersByTime(1_001);
    expect(readCache("shared")).toBeUndefined();
  });

  it("stores explicit cache values", () => {
    writeCache("height", 123, 1_000);
    expect(readCache<number>("height")).toBe(123);
  });

  it("limits requests per key and resets after the window", () => {
    expect(consumeRateLimit("client", 2, 1_000, 10).allowed).toBe(true);
    expect(consumeRateLimit("client", 2, 1_000, 20).allowed).toBe(true);
    const rejected = consumeRateLimit("client", 2, 1_000, 30);
    expect(rejected.allowed).toBe(false);
    expect(rejected.remaining).toBe(0);
    expect(consumeRateLimit("client", 2, 1_000, 1_011).allowed).toBe(true);
  });
});
