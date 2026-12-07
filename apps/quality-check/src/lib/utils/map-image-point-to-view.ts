type Size = {
  width: number;
  height: number;
};

type Point = {
  x: number;
  y: number;
};

const getCoverTransform = (imageSize: Size, viewSize: Size) => {
  const scale = Math.max(
    viewSize.width / imageSize.width,
    viewSize.height / imageSize.height,
  );
  const offsetX = (viewSize.width - imageSize.width * scale) / 2;
  const offsetY = (viewSize.height - imageSize.height * scale) / 2;

  return {scale, offsetX, offsetY};
};

const mapImagePointToView = (
  point: Point,
  imageSize: Size,
  viewSize: Size,
): Point => {
  if (
    imageSize.width <= 0 ||
    imageSize.height <= 0 ||
    viewSize.width <= 0 ||
    viewSize.height <= 0
  ) {
    return point;
  }

  const {scale, offsetX, offsetY} = getCoverTransform(imageSize, viewSize);

  return {
    x: point.x * scale + offsetX,
    y: point.y * scale + offsetY,
  };
};

export const mapViewPointToImage = (
  point: Point,
  imageSize: Size,
  viewSize: Size,
): Point => {
  if (
    imageSize.width <= 0 ||
    imageSize.height <= 0 ||
    viewSize.width <= 0 ||
    viewSize.height <= 0
  ) {
    return point;
  }

  const {scale, offsetX, offsetY} = getCoverTransform(imageSize, viewSize);

  return {
    x: (point.x - offsetX) / scale,
    y: (point.y - offsetY) / scale,
  };
};

export const mapBarcodeCornersToView = (
  cornerPoints: Point[],
  imageSize: Size,
  viewSize: Size,
): Point[] | null => {
  if (cornerPoints.length < 4) {
    return null;
  }

  return cornerPoints.map(point =>
    mapImagePointToView(point, imageSize, viewSize),
  );
};
