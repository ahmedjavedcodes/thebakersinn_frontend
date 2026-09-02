import { describe, expect, it } from "vitest";
import { formatMoney } from "@/lib/format";

describe("formatMoney", () => {
  it("formats a whole-number PKR amount without decimals", () => {
    expect(formatMoney("2450.00")).toBe("Rs 2,450");
  });

  it("formats a fractional PKR amount with two decimals", () => {
    expect(formatMoney("1999.50")).toBe("Rs 1,999.50");
  });

  it("defaults to PKR when no currency is given", () => {
    expect(formatMoney("100.00")).toBe("Rs 100");
  });

  it("uses a plain suffix for non-PKR currencies", () => {
    expect(formatMoney("50.00", "USD")).toBe("50 USD");
  });

  it("adds thousands separators", () => {
    expect(formatMoney("123456.00")).toBe("Rs 123,456");
  });
});
