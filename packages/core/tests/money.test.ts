import { describe, expect, it } from "vitest";

import {
  calculateLineGrossKobo,
  calculateOutstandingKobo,
  calculateTaxFromInclusiveKobo,
  calculateTaxOnExclusiveKobo,
  parseQuantityToMicros,
} from "../src/money";

describe("quantity parsing", () => {
  it("converts decimal strings to integer micro-units without floating point", () => {
    expect(parseQuantityToMicros("1")).toBe(1_000_000n);
    expect(parseQuantityToMicros("1.5")).toBe(1_500_000n);
    expect(parseQuantityToMicros("2.75")).toBe(2_750_000n);
    expect(parseQuantityToMicros("0.000001")).toBe(1n);
  });

  it.each(["", "abc", "-1", "1.0000000", "1e3", "NaN"])(
    "rejects invalid quantity %j",
    (quantity) => {
      expect(() => parseQuantityToMicros(quantity)).toThrow(RangeError);
    },
  );
});

describe("line gross calculation", () => {
  it("calculates whole and fractional quantities in integer kobo", () => {
    expect(calculateLineGrossKobo(25_000n, "2")).toBe(50_000n);
    expect(calculateLineGrossKobo(19_999n, "1.5")).toBe(29_999n);
  });

  it("rounds half a kobo up", () => {
    expect(calculateLineGrossKobo(1n, "0.5")).toBe(1n);
    expect(calculateLineGrossKobo(1n, "0.499999")).toBe(0n);
  });

  it("does not lose precision above Number.MAX_SAFE_INTEGER", () => {
    expect(calculateLineGrossKobo(9_007_199_254_740_993n, "2")).toBe(
      18_014_398_509_481_986n,
    );
  });

  it("rejects negative prices and zero quantities", () => {
    expect(() => calculateLineGrossKobo(-1n, "1")).toThrow(RangeError);
    expect(() => calculateLineGrossKobo(1n, "0")).toThrow(RangeError);
  });
});

describe("tax calculation", () => {
  it("calculates exclusive tax using integer basis points", () => {
    expect(calculateTaxOnExclusiveKobo(10_000n, 750)).toBe(750n);
    expect(calculateTaxOnExclusiveKobo(101n, 750)).toBe(8n);
  });

  it("extracts inclusive tax using integer basis points", () => {
    expect(calculateTaxFromInclusiveKobo(10_750n, 750)).toBe(750n);
    expect(calculateTaxFromInclusiveKobo(10_000n, 0)).toBe(0n);
  });

  it("rejects negative amounts and rates", () => {
    expect(() => calculateTaxOnExclusiveKobo(-1n, 750)).toThrow(RangeError);
    expect(() => calculateTaxOnExclusiveKobo(100n, -1)).toThrow(RangeError);
  });
});

describe("outstanding balances", () => {
  it("subtracts multiple payment allocations from the approved total", () => {
    expect(calculateOutstandingKobo(50_000n, [10_000n, 15_000n])).toBe(25_000n);
    expect(calculateOutstandingKobo(50_000n, [20_000n, 30_000n])).toBe(0n);
  });

  it("rejects over-allocation and negative allocations", () => {
    expect(() => calculateOutstandingKobo(50_000n, [50_001n])).toThrow(
      RangeError,
    );
    expect(() => calculateOutstandingKobo(50_000n, [-1n])).toThrow(RangeError);
  });
});
