const MICRO_UNITS_PER_UNIT = 1_000_000n;
const BASIS_POINTS_PER_WHOLE = 10_000n;

function assertNonNegativeKobo(value: bigint, name: string): void {
  if (value < 0n) {
    throw new RangeError(`${name} must not be negative`);
  }
}

function assertBasisPoints(value: number): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError("Tax rate must be a non-negative safe integer in basis points");
  }
}

function divideNonNegativeHalfUp(numerator: bigint, denominator: bigint): bigint {
  if (numerator < 0n || denominator <= 0n) {
    throw new RangeError("Half-up division requires a non-negative numerator and positive denominator");
  }

  return (numerator + denominator / 2n) / denominator;
}

/** Parse a base-ten quantity into integer millionths. No Number conversion is used. */
export function parseQuantityToMicros(quantity: string): bigint {
  const match = /^(\d+)(?:\.(\d{1,6}))?$/.exec(quantity);
  if (!match) {
    throw new RangeError("Quantity must be a non-negative decimal with at most 6 decimal places");
  }

  const whole = match[1];
  if (whole === undefined) {
    throw new RangeError("Quantity is required");
  }

  const fraction = (match[2] ?? "").padEnd(6, "0");
  return BigInt(whole) * MICRO_UNITS_PER_UNIT + BigInt(fraction || "0");
}

/** Calculate a line before discounts and tax, rounding once to the nearest kobo. */
export function calculateLineGrossKobo(
  unitPriceKobo: bigint,
  quantity: string,
): bigint {
  assertNonNegativeKobo(unitPriceKobo, "Unit price");
  const quantityMicros = parseQuantityToMicros(quantity);
  if (quantityMicros <= 0n) {
    throw new RangeError("Order quantity must be greater than zero");
  }

  return divideNonNegativeHalfUp(
    unitPriceKobo * quantityMicros,
    MICRO_UNITS_PER_UNIT,
  );
}

/** Calculate tax added to an exclusive net amount. 750 basis points means 7.5%. */
export function calculateTaxOnExclusiveKobo(
  netKobo: bigint,
  taxBasisPoints: number,
): bigint {
  assertNonNegativeKobo(netKobo, "Net amount");
  assertBasisPoints(taxBasisPoints);
  return divideNonNegativeHalfUp(
    netKobo * BigInt(taxBasisPoints),
    BASIS_POINTS_PER_WHOLE,
  );
}

/** Extract the tax portion already included in a gross amount. */
export function calculateTaxFromInclusiveKobo(
  grossKobo: bigint,
  taxBasisPoints: number,
): bigint {
  assertNonNegativeKobo(grossKobo, "Gross amount");
  assertBasisPoints(taxBasisPoints);
  return divideNonNegativeHalfUp(
    grossKobo * BigInt(taxBasisPoints),
    BASIS_POINTS_PER_WHOLE + BigInt(taxBasisPoints),
  );
}

/** Outstanding kobo from an immutable approved total and non-reversed allocations. */
export function calculateOutstandingKobo(
  approvedTotalKobo: bigint,
  allocationsKobo: readonly bigint[],
): bigint {
  assertNonNegativeKobo(approvedTotalKobo, "Approved total");
  let allocatedKobo = 0n;

  for (const allocationKobo of allocationsKobo) {
    assertNonNegativeKobo(allocationKobo, "Payment allocation");
    allocatedKobo += allocationKobo;
  }

  if (allocatedKobo > approvedTotalKobo) {
    throw new RangeError("Payment allocations exceed the approved order total");
  }

  return approvedTotalKobo - allocatedKobo;
}
