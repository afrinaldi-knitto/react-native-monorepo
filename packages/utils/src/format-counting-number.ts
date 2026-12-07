export const roundToDecimalPlaces = (
  value: number,
  decimalPlaces: number,
): number => {
  const factor = 10 ** decimalPlaces;
  return Math.round(value * factor) / factor;
};

export const formatCountingNumber = (
  value: number,
  decimalPlaces: number,
  decimalSeparator = '.',
): string => {
  const rounded = roundToDecimalPlaces(value, decimalPlaces);
  const [integerPart, fractionalPart = ''] = rounded
    .toFixed(decimalPlaces)
    .split('.');

  if (decimalPlaces === 0) {
    return integerPart;
  }

  return `${integerPart}${decimalSeparator}${fractionalPart}`;
};

export const areCountingValuesEqual = (
  a: number | null,
  b: number | null,
  decimalPlaces: number,
): boolean => {
  if (a === null && b === null) {
    return true;
  }

  if (a === null || b === null) {
    return false;
  }

  return roundToDecimalPlaces(a, decimalPlaces) === roundToDecimalPlaces(b, decimalPlaces);
};
