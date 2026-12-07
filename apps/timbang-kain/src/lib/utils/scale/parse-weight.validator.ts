export const ERR_WEIGHT_FORMAT =
  'Data berat tidak terdeteksi. Silahkan hubungi tim IT!';

export const isValidUom = (uom?: string) => {
  const normalizedUom = uom?.trim().toLowerCase();
  if (normalizedUom !== 'kg' && normalizedUom !== 'g') {
    console.error('[scale] UOM Data :', uom);
    throw new Error(
      'Format unit of measurement timbangan tidak sesuai. Silahkan hubungi tim IT!',
    );
  }
};

export const isValidStableStat = (stableStat?: string) => {
  const lowerCaseStableStat = stableStat?.toLowerCase();
  if (lowerCaseStableStat !== 'st' && lowerCaseStableStat !== 'us') {
    console.error('[scale] Stable Stat Data :', stableStat);
    throw new Error(
      'Format symbol stabil pada timbangan tidak sesuai. Silahkan hubungi tim IT!',
    );
  }
};
