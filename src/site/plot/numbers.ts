const write = (value: number, decimals: number, isFixed: boolean) => {
  const rounded = Number(value.toFixed(decimals));
  const written = (rounded === 0 ? 0 : rounded).toLocaleString('en', {
    minimumFractionDigits: isFixed ? decimals : 0,
    maximumFractionDigits: decimals,
  });
  return written.replace('-', '−');
};

/** A number as it is read: at most two decimals, a true minus sign, and no minus before zero. */
export const formatNumber = (value: number, decimals = 2): string => write(value, decimals, false);

/** A number that changes while it is read. It keeps all its decimals, so its digits stay in place. */
export const formatMoving = (value: number, decimals: number): string =>
  write(value, decimals, true);

/** How many decimals are worth reading in numbers that go up to this one. */
export function decimalsUpTo(largest: number): number {
  if (largest >= 1000) return 0;
  if (largest >= 100) return 1;
  return largest >= 1 ? 2 : 3;
}

/** A written number with its unit. */
export const withUnit = (number: string, unit = ''): string =>
  `${number}${unit === '' || unit === '°' ? '' : ' '}${unit}`;
