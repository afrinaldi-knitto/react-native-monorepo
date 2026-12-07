import { BarcodeBounds, mapNormalizedBoundsToPixels } from "@knittotextile/android-camera";

type Point = {
  x: number;
  y: number;
};

type Layout = {
  width: number;
  height: number;
};

export const cornersFromBarcodeBounds = (
  bounds: BarcodeBounds,
  layout: Layout,
): Point[] => {
  if (layout.width <= 0 || layout.height <= 0) {
    return [];
  }

  const pixelBounds = mapNormalizedBoundsToPixels(
    bounds,
    layout.width,
    layout.height,
  );

  return [
    pixelBounds.topLeft,
    pixelBounds.topRight,
    pixelBounds.bottomRight,
    pixelBounds.bottomLeft,
  ];
};
