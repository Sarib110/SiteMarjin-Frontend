/** Formats an amount in the currency's smallest unit (cents), e.g. 4900 USD → "$49" and 4950 USD → "$49.50". */
export function formatMoney(minorUnits: number, currency: string): string {
  const digits = new Intl.NumberFormat("en-US", { style: "currency", currency }).resolvedOptions()
    .maximumFractionDigits ?? 2;
  const value = minorUnits / 10 ** digits;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: Number.isInteger(value) ? 0 : digits,
    maximumFractionDigits: digits,
  }).format(value);
}
