import Decimal from 'decimal.js';
import {
  AND_SCALE_NAME,
  AVERY_FMT1_SCALE_NAME,
} from '@/lib/variables/scale';
import {
  ERR_WEIGHT_FORMAT,
  isValidStableStat,
  isValidUom,
} from './parse-weight.validator';

const normalizeWeight = (rawWeight: string) => {
  return rawWeight.trim().replace(/[+,]/g, m => (m === ',' ? '.' : ''));
};

const weightStandarization = (stringWeight: string, uom: string) => {
  const baseWeight = new Decimal(stringWeight);
  const weight =
    uom.trim().toLowerCase() === 'kg' ? baseWeight.mul(1000) : baseWeight;

  return weight.toDecimalPlaces(4);
};

const andDataParser = (data: string) => {
  const trimmedData = data.trim();
  const stableStatus = data.substring(0, 2);
  const uom = data.substring(data.length - 2, data.length).trim();

  isValidUom(uom);
  isValidStableStat(stableStatus);

  const rawWeight = trimmedData.match(/[+-]?\d+([.,]\d+)?/);

  if (!rawWeight) {
    console.error('[scale] AND Weight Data Unsupported :', trimmedData);
    throw new Error(ERR_WEIGHT_FORMAT);
  }

  const cleanedWeight = normalizeWeight(rawWeight[0]);
  const standardWeight = weightStandarization(cleanedWeight, uom);

  return {
    stableStatus: stableStatus.toLowerCase(),
    weight: standardWeight,
  };
};

const standardDataParser = (data: string) => {
  const splittedData = data.split('#');

  if (splittedData.length !== 3) {
    console.error('[scale] Wrong Weight Data :', data);
    throw new Error(
      'Format data dari timbangan tidak sesuai. Silahkan hubungi tim IT!',
    );
  }

  const [rawStableStatus, rawWeight, rawUom] = splittedData;

  const stableStatus = rawStableStatus.trim();
  const uom = rawUom.trim();

  isValidUom(uom);
  isValidStableStat(stableStatus);

  const cleanedWeight = normalizeWeight(rawWeight);
  const standardWeight = weightStandarization(cleanedWeight, uom);

  return {
    stableStatus: stableStatus.toLowerCase(),
    weight: standardWeight,
  };
};

const averyFmt1DataParser = (data: string) => {
  const splittedData = data.split('#');

  if (splittedData.length !== 3) {
    console.error('[scale] Wrong Weight Data :', data);
    throw new Error(
      'Format data dari timbangan tidak sesuai. Silahkan hubungi tim IT!',
    );
  }

  const [rawStableStatus, rawWeight, rawUom] = splittedData;

  const stableStatus = rawStableStatus.trim();
  const uom = rawUom.trim();

  isValidUom(uom);

  const lowerCaseStableStat = stableStatus?.toLowerCase();
  if (lowerCaseStableStat !== 's' && lowerCaseStableStat !== 'm') {
    console.error('[scale] Stable Stat Data :', stableStatus);
    throw new Error(
      'Format symbol stabil pada timbangan tidak sesuai. Silahkan hubungi tim IT!',
    );
  }

  const cleanedWeight = normalizeWeight(rawWeight);
  const standardWeight = weightStandarization(cleanedWeight, uom);

  return {
    stableStatus: lowerCaseStableStat === 's' ? 'st' : 'us',
    weight: standardWeight,
  };
};

export const parseWeightData = (
  data: string,
  merk_timbangan: string | null,
) => {
  switch (merk_timbangan) {
    case AND_SCALE_NAME:
      return andDataParser(data);
    case AVERY_FMT1_SCALE_NAME:
      return averyFmt1DataParser(data);
    default:
      return standardDataParser(data);
  }
};
