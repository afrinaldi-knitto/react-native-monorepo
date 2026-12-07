import Decimal from 'decimal.js';

const EMPTY_DISPLAY = '--';

export const gramsToKgDisplay = (grams: Decimal | null): string => {
  if (!grams) {
    return EMPTY_DISPLAY;
  }

  return grams.div(1000).toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toFixed(2);
};
