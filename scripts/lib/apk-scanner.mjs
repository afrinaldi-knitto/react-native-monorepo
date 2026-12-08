import fs from 'node:fs';
import path from 'node:path';

const APK_OUTPUT_REL = path.join('android', 'app', 'build', 'outputs', 'apk');

const readJsonSafe = filePath => {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
};

const walkFiles = dir => {
  const results = [];
  if (!fs.existsSync(dir)) return results;

  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
};

const findNearestMetadata = (apkPath, stopDir) => {
  let current = path.dirname(apkPath);
  const resolvedStop = path.resolve(stopDir);

  while (path.resolve(current).startsWith(resolvedStop)) {
    const metaPath = path.join(current, 'output-metadata.json');
    if (fs.existsSync(metaPath)) {
      const data = readJsonSafe(metaPath);
      if (data) {
        return {metadata: data, metadataDir: current};
      }
    }
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return null;
};

const inferVariantFromPath = (apkPath, apkRootDir) => {
  const rel = path.relative(apkRootDir, path.dirname(apkPath));
  const segments = rel
    .split(path.sep)
    .filter(seg => seg && !seg.startsWith('@'));

  if (segments.length === 0) return 'unknown';
  if (segments.length === 1) return segments[0];

  const [first, ...rest] = segments;
  return (
    first +
    rest.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join('')
  );
};

const matchMetadataElement = (metadata, apkPath, metadataDir) => {
  if (!Array.isArray(metadata?.elements) || metadata.elements.length === 0) {
    return null;
  }
  const relFromMeta = path
    .relative(metadataDir, apkPath)
    .split(path.sep)
    .join('/');
  const baseName = path.basename(apkPath);

  return (
    metadata.elements.find(el => {
      if (!el?.outputFile) return false;
      const normalized = String(el.outputFile).split('\\').join('/');
      return (
        normalized === relFromMeta ||
        path.basename(normalized) === baseName
      );
    }) ?? metadata.elements[0]
  );
};

export const formatBytes = bytes => {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let idx = 0;
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024;
    idx += 1;
  }
  return idx === 0 ? `${Math.round(value)} ${units[idx]}` : `${value.toFixed(1)} ${units[idx]}`;
};

export const formatRelativeTime = (mtimeMs, nowMs = Date.now()) => {
  const diffSec = Math.max(0, Math.floor((nowMs - mtimeMs) / 1000));
  if (diffSec < 60) return `${diffSec}d lalu`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}j lalu`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay}h lalu`;
};

export const buildDownloadFilename = apk => {
  const slug = String(apk.appSlug || 'app')
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const variant = String(apk.variant || 'apk')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const version = apk.versionName
    ? `v${String(apk.versionName).replace(/[^a-zA-Z0-9._-]+/g, '')}`
    : '';
  const code =
    apk.versionCode !== null && apk.versionCode !== undefined
      ? `(${String(apk.versionCode).replace(/[^0-9]+/g, '')})`
      : '';

  const parts = [slug, variant, version].filter(Boolean);
  const base = parts.join('-') + (code ? `-${code.replace(/[()]/g, '')}` : '');
  return `${base || 'app'}.apk`;
};

export const scanMonorepoApks = (rootDir, options = {}) => {
  const appsDir = path.join(rootDir, 'apps');
  if (!fs.existsSync(appsDir)) {
    return [];
  }

  const appFilter = options.app ? String(options.app).toLowerCase() : null;
  const variantFilter = options.variant
    ? String(options.variant).toLowerCase()
    : null;

  const entries = fs.readdirSync(appsDir, {withFileTypes: true});
  const apks = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;

    const appSlug = entry.name;
    const appDir = path.join(appsDir, appSlug);
    const pkg = readJsonSafe(path.join(appDir, 'package.json'));
    const appJson = readJsonSafe(path.join(appDir, 'app.json'));
    const packageName = pkg?.name ?? appSlug;
    const displayName = appJson?.displayName ?? appJson?.name ?? appSlug;

    if (
      appFilter &&
      !appSlug.toLowerCase().includes(appFilter) &&
      !packageName.toLowerCase().includes(appFilter) &&
      !displayName.toLowerCase().includes(appFilter)
    ) {
      continue;
    }

    const apkRootDir = path.join(appDir, APK_OUTPUT_REL);
    const files = walkFiles(apkRootDir).filter(file =>
      file.toLowerCase().endsWith('.apk'),
    );

    for (const filePath of files) {
      let stat;
      try {
        stat = fs.statSync(filePath);
      } catch {
        continue;
      }

      const metaHit = findNearestMetadata(filePath, apkRootDir);
      const metadata = metaHit?.metadata ?? null;
      const element = metaHit
        ? matchMetadataElement(metadata, filePath, metaHit.metadataDir)
        : null;

      const variant =
        metadata?.variantName || inferVariantFromPath(filePath, apkRootDir);

      if (variantFilter && !variant.toLowerCase().includes(variantFilter)) {
        continue;
      }

      const versionName = element?.versionName ?? pkg?.version ?? null;
      const versionCode =
        element?.versionCode ??
        (pkg?.versionCode !== undefined ? pkg.versionCode : null);

      const apk = {
        appSlug,
        packageName,
        displayName,
        variant,
        applicationId: metadata?.applicationId ?? null,
        versionName,
        versionCode,
        fileName: path.basename(filePath),
        filePath,
        relativePath: path.relative(rootDir, filePath),
        sizeBytes: stat.size,
        mtimeMs: stat.mtimeMs,
      };
      apk.downloadName = buildDownloadFilename(apk);
      apks.push(apk);
    }
  }

  apks.sort((a, b) => b.mtimeMs - a.mtimeMs);
  return apks;
};
