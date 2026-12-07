export const calculateTextHeight = (
  text: string,
  cellWidth: number | 'auto',
  fontSize: number,
  padding: number,
  lineHeightMultiplier: number = 2.7,
  averageCharWidth: number = fontSize * 0.57,
) => {
  const textLength = text.length;
  const textWidth = textLength * averageCharWidth;

  const effectiveWidth =
    cellWidth === 'auto' ? textWidth + 2 * padding : cellWidth;

  const numberOfLines = Math.ceil(textWidth / effectiveWidth);
  const lineHeight = fontSize * lineHeightMultiplier;

  const minHeight = lineHeight + 2 * padding;

  return Math.max(numberOfLines * lineHeight + 2 * padding, minHeight);
};

export function calculateDynamicTextHeight(
  text: string,
  cellWidth: number | 'auto',
  fontSize: number,
  padding: number,
  charWidthFactor: number = 0.8,
  minHeightRatio: number = 40 / 12,
): number {
  if (!text || text.trim().length === 0) {
    return fontSize * minHeightRatio;
  }

  const averageCharWidth = fontSize * charWidthFactor;
  const textWidth = text.length * averageCharWidth;

  const effectiveWidth =
    cellWidth === 'auto' ? textWidth + 2 * padding : cellWidth;

  const availableWidthForText = effectiveWidth - 2 * padding;

  const charsPerLine =
    Math.floor(availableWidthForText / averageCharWidth) || 1;

  let lines = 0;
  let currentLineLength = 0;

  const words = text.split(/\s+/);

  for (const word of words) {
    if (word.length === 0) {
      continue;
    }

    if (word.length > charsPerLine) {
      if (currentLineLength > 0) {
        lines++;
        currentLineLength = 0;
      }

      const fullLines = Math.floor(word.length / charsPerLine);
      lines += fullLines;
      const remainder = word.length % charsPerLine;
      currentLineLength = remainder;
    } else {
      if (currentLineLength === 0) {
        currentLineLength = word.length;
      } else {
        if (currentLineLength + 1 + word.length <= charsPerLine) {
          currentLineLength += 1 + word.length;
        } else {
          lines++;
          currentLineLength = word.length;
        }
      }
    }
  }

  if (currentLineLength > 0) {
    lines++;
  }

  const minHeight = fontSize * minHeightRatio;
  const totalHeight =
    lines === 1 ? minHeight : minHeight + (lines - 1) * fontSize;

  return totalHeight;
}
