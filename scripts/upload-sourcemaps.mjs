#!/usr/bin/env node

/**
 * Upload React Native JS source maps to Firebase Crashlytics (Android).
 *
 * Prerequisites:
 * 1. `firebase login` (or CI token)
 * 2. A matching *Release* Gradle build already run for the variant
 *
 * Env:
 * - CRASHLYTICS_VARIANT — default `productionRelease` (e.g. `developmentRelease`)
 * - CRASHLYTICS_APP_ID — optional; otherwise read from android/app/google-services.json
 * - CRASHLYTICS_PACKAGE_NAME — optional; override package Android (default: applicationId dari build.gradle + suffix flavor)
 * - FIREBASE_TOKEN — optional for CI (`firebase login:ci`)
 *
 * Package name mengikuti `new-project` + `android/app/build.gradle`: applicationId dasar +
 * `applicationIdSuffix` per flavor (development selalu `.development`; production boleh tanpa suffix).
 */

import {execSync} from 'child_process';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const androidAppDir = path.join(rootDir, 'android', 'app');

const variant = process.env.CRASHLYTICS_VARIANT ?? 'productionRelease';
const sourcemapsDir = path.join(
  androidAppDir,
  'build',
  'generated',
  'sourcemaps',
  'react',
  variant,
);

const log = {
  info: msg => console.log(`ℹ ${msg}`),
  ok: msg => console.log(`✓ ${msg}`),
  warn: msg => console.warn(`⚠ ${msg}`),
  error: msg => console.error(`✗ ${msg}`),
};

const fileExists = targetPath => {
  try {
    fs.accessSync(targetPath, fs.constants.R_OK);
    return true;
  } catch {
    return false;
  }
};

const readGradleContent = () => {
  const gradlePath = path.join(androidAppDir, 'build.gradle');
  if (!fileExists(gradlePath)) {
    return null;
  }
  return fs.readFileSync(gradlePath, 'utf8');
};

const readBaseApplicationId = gradleContent => {
  if (!gradleContent) {
    return null;
  }
  const fromDefaultConfig = gradleContent.match(
    /defaultConfig\s*\{[\s\S]*?applicationId\s+["']([^"']+)["']/,
  );
  if (fromDefaultConfig?.[1]) {
    return fromDefaultConfig[1];
  }
  const fallback = gradleContent.match(/applicationId\s+["']([^"']+)["']/);
  return fallback?.[1] ?? null;
};

const readFlavorApplicationIdSuffix = (gradleContent, flavorName) => {
  if (!gradleContent) {
    return null;
  }
  const blockMatch = gradleContent.match(
    new RegExp(`${flavorName}\\s*\\{([^}]*)\\}`, 's'),
  );
  if (!blockMatch) {
    return null;
  }
  const suffixMatch = blockMatch[1].match(
    /applicationIdSuffix\s+["']([^"']*)["']/,
  );
  return suffixMatch ? suffixMatch[1] : '';
};

const readGoogleServicesAppId = packageName => {
  const jsonPath = path.join(androidAppDir, 'google-services.json');
  if (!fileExists(jsonPath)) {
    return null;
  }
  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const client = data.client?.find(
    entry =>
      entry.client_info?.android_client_info?.package_name === packageName,
  );
  return client?.client_info?.mobilesdk_app_id ?? null;
};

const resolveFlavorNameFromVariant = () => {
  const lower = variant.toLowerCase();
  if (lower.startsWith('development')) {
    return 'development';
  }
  if (lower.startsWith('production')) {
    return 'production';
  }
  return null;
};

const resolvePackageName = () => {
  if (process.env.CRASHLYTICS_PACKAGE_NAME) {
    return process.env.CRASHLYTICS_PACKAGE_NAME;
  }

  const gradleContent = readGradleContent();
  const baseApplicationId = readBaseApplicationId(gradleContent);
  const flavorName = resolveFlavorNameFromVariant();
  if (!baseApplicationId || !flavorName) {
    return null;
  }

  const suffix = readFlavorApplicationIdSuffix(gradleContent, flavorName);
  if (suffix === null) {
    return null;
  }

  return `${baseApplicationId}${suffix}`;
};

const resolveAppId = () => {
  if (process.env.CRASHLYTICS_APP_ID) {
    return process.env.CRASHLYTICS_APP_ID;
  }
  const packageName = resolvePackageName();
  if (!packageName) {
    return null;
  }
  return readGoogleServicesAppId(packageName);
};

const resolveSourceMapPath = () => {
  const composed = path.join(sourcemapsDir, 'index.android.bundle.map');
  if (fileExists(composed)) {
    return composed;
  }

  const packager = path.join(
    sourcemapsDir,
    'index.android.bundle.packager.map',
  );
  const compiler = path.join(
    sourcemapsDir,
    'index.android.bundle.compiler.map',
  );

  if (fileExists(packager) && fileExists(compiler)) {
    log.info('Menyusun source map Hermes (packager + compiler)…');
    const composeScript = path.join(
      rootDir,
      'node_modules',
      'react-native',
      'scripts',
      'compose-source-maps.js',
    );
    if (!fileExists(composeScript)) {
      throw new Error(
        `compose-source-maps.js tidak ditemukan: ${composeScript}`,
      );
    }
    execSync(
      `node "${composeScript}" "${packager}" "${compiler}" -o "${composed}"`,
      {stdio: 'inherit', cwd: rootDir},
    );
    return composed;
  }

  return null;
};

const gradleVariantSegment = () => {
  return `${variant.charAt(0).toUpperCase()}${variant.slice(1)}`;
};

const resolveMappingFileIdResource = () => {
  const injectDir = `injectCrashlyticsMappingFileId${gradleVariantSegment()}`;
  const preferred = path.join(
    androidAppDir,
    'build',
    'generated',
    'res',
    injectDir,
    'values',
    'com_google_firebase_crashlytics_mappingfileid.xml',
  );
  if (fileExists(preferred)) {
    return preferred;
  }

  const buildDir = path.join(androidAppDir, 'build', 'generated', 'res');
  if (!fileExists(buildDir)) {
    return null;
  }

  const variantLower = variant.toLowerCase();
  const candidates = [];
  for (const entry of fs.readdirSync(buildDir, {withFileTypes: true})) {
    if (!entry.isDirectory() || !entry.name.startsWith('injectCrashlyticsMappingFileId')) {
      continue;
    }
    const xmlPath = path.join(
      buildDir,
      entry.name,
      'values',
      'com_google_firebase_crashlytics_mappingfileid.xml',
    );
    if (fileExists(xmlPath) && entry.name.toLowerCase().includes(variantLower)) {
      candidates.push(xmlPath);
    }
  }

  if (candidates.length === 1) {
    return candidates[0];
  }
  if (candidates.length > 1) {
    log.warn(
      `Beberapa resource file cocok variant; gunakan build ulang atau hapus artefak lama. Mengambil: ${candidates[0]}`,
    );
    return candidates[0];
  }

  return null;
};

const runUpload = (appId, resourceFile, sourceMapPath) => {
  const command = [
    'npx',
    'firebase',
    'crashlytics:mappingfile:upload',
    `--app=${appId}`,
    `--resource-file=${resourceFile}`,
    sourceMapPath,
  ].join(' ');
  log.info(`Menjalankan: ${command}`);
  execSync(command, {
    stdio: 'inherit',
    cwd: rootDir,
    env: process.env,
    shell: true,
  });
};

const main = () => {
  log.info(`Variant: ${variant}`);
  log.info(`Folder source map: ${sourcemapsDir}`);

  if (!fileExists(sourcemapsDir)) {
    log.error(
      `Folder source map tidak ada. Jalankan build release dulu, contoh:\n` +
        `  cd android && gradlew assemble${variant.charAt(0).toUpperCase()}${variant.slice(1)}`,
    );
    process.exit(1);
  }

  const sourceMapPath = resolveSourceMapPath();
  if (!sourceMapPath) {
    log.error(
      `Source map tidak ditemukan di ${sourcemapsDir}.\n` +
        `Harus ada index.android.bundle.map atau pasangan packager.map + compiler.map (Hermes).`,
    );
    process.exit(1);
  }
  log.ok(`Source map: ${path.relative(rootDir, sourceMapPath)}`);

  const packageName = resolvePackageName();
  if (!packageName) {
    log.error(
      'Package Android tidak bisa ditentukan. Pastikan android/app/build.gradle memiliki applicationId, CRASHLYTICS_VARIANT diawali development atau production, atau set CRASHLYTICS_PACKAGE_NAME.',
    );
    process.exit(1);
  }
  log.ok(`Package Android: ${packageName}`);

  const appId = resolveAppId();
  if (!appId) {
    log.error(
      `Firebase App ID tidak ditemukan untuk package "${packageName}". Set CRASHLYTICS_APP_ID atau pastikan google-services.json punya client dengan package_name yang sama (seperti setelah pnpm new-project).`,
    );
    process.exit(1);
  }
  log.ok(`Firebase App ID: ${appId}`);

  const resourceFile = resolveMappingFileIdResource();
  if (!resourceFile) {
    log.error(
      `File resource Crashlytics untuk variant ${variant} tidak ditemukan (injectCrashlyticsMappingFileId${gradleVariantSegment()}).\n` +
        'Build ulang variant release yang sama — file ini dibuat saat Gradle build.',
    );
    process.exit(1);
  }
  log.ok(`Resource file: ${path.relative(rootDir, resourceFile)}`);

  runUpload(appId, resourceFile, sourceMapPath);
  log.ok('Upload source map selesai.');
};

main();
