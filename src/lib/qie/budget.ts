/**
 * Hard request cap for a single scan. It prevents a pathological contract or
 * a slow upstream from turning one scan into an unbounded fan-out.
 */
export class RequestBudget {
  private used = 0;

  constructor(public readonly limit: number) {}

  take(): boolean {
    if (this.used >= this.limit) return false;
    this.used += 1;
    return true;
  }

  get usedCount() {
    return this.used;
  }

  get remaining() {
    return Math.max(0, this.limit - this.used);
  }
}
