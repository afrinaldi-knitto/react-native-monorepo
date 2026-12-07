export const toFileUri = (filePath: string) => {
  if (filePath.startsWith('file://')) {
    return filePath;
  }

  return `file://${filePath}`;
};
