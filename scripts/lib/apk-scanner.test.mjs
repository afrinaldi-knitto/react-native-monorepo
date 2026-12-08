import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  buildDownloadFilename,
  formatBytes,
  scanMonorepoApks,
} from './apk-scanner.mjs';

const mkFixture = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'apk-scanner-test-'));

  // App 1: scoped outputFile + AGP v3 output-metadata.json across two variants
  const app1 = path.join(root, 'apps', 'quality-check');
  fs.mkdirSync(app1, {recursive: true});
  fs.writeFileSync(
    path.join(app1, 'package.json'),
    JSON.stringify({name: '@knitto/quality-check', version: '0.1.0', versionCode: 1}),
  );
  fs.writeFileSync(
    path.join(app1, 'app.json'),
    JSON.stringify({name: 'QualityCheck', displayName: 'Quality Check'}),
  );

  const devDir = path.join(app1, 'android/app/build/outputs/apk/development/debug');
  const devScopedDir = path.join(devDir, '@knitto');
  fs.mkdirSync(devScopedDir, {recursive: true});
  const devApk = path.join(devScopedDir, 'quality-check - V.0.1.0 -dev-1.apk');
  fs.writeFileSync(devApk, Buffer.alloc(1024, 1));
  fs.writeFileSync(
    path.join(devDir, 'output-metadata.json'),
    JSON.stringify({
      version: 3,
      applicationId: 'com.knitto.qualitycheck.development',
      variantName: 'developmentDebug',
      elements: [
        {
          versionCode: 1,
          versionName: '0.1.0',
          outputFile: '@knitto/quality-check - V.0.1.0 -dev-1.apk',
        },
      ],
    }),
  );
  const olderTime = new Date(Date.now() - 60_000);
  fs.utimesSync(devApk, olderTime, olderTime);

  const prodDir = path.join(app1, 'android/app/build/outputs/apk/production/release');
  const prodScopedDir = path.join(prodDir, '@knitto');
  fs.mkdirSync(prodScopedDir, {recursive: true});
  const prodApk = path.join(prodScopedDir, 'quality-check - V.0.2.0 -rc-4.apk');
  fs.writeFileSync(prodApk, Buffer.alloc(2048, 2));
  fs.writeFileSync(
    path.join(prodDir, 'output-metadata.json'),
    JSON.stringify({
      version: 3,
      applicationId: 'com.knitto.qualitycheck.production',
      variantName: 'productionRelease',
      elements: [
        {
          versionCode: 4,
          versionName: '0.2.0',
          outputFile: '@knitto/quality-check - V.0.2.0 -rc-4.apk',
        },
      ],
    }),
  );

  // App 2: no output-metadata.json (fallback to folder path + package.json)
  const app2 = path.join(root, 'apps', 'warehouse-scan');
  fs.mkdirSync(app2, {recursive: true});
  fs.writeFileSync(
    path.join(app2, 'package.json'),
    JSON.stringify({name: '@knitto/warehouse-scan', version: '1.0.1', versionCode: 2}),
  );
  const app2ApkDir = path.join(app2, 'android/app/build/outputs/apk/staging/debug');
  fs.mkdirSync(app2ApkDir, {recursive: true});
  const app2Apk = path.join(app2ApkDir, 'app-staging-debug.apk');
  fs.writeFileSync(app2Apk, Buffer.alloc(512, 3));
  const midTime = new Date(Date.now() - 30_000);
  fs.utimesSync(app2Apk, midTime, midTime);

  return root;
};

test('scanMonorepoApks discovers scoped APKs across all apps & variants sorted by newest', () => {
  const root = mkFixture();
  try {
    const apks = scanMonorepoApks(root);
    assert.equal(apks.length, 3);

    // Sorted newest first
    assert.equal(apks[0].appSlug, 'quality-check');
    assert.equal(apks[0].variant, 'productionRelease');
    assert.equal(apks[0].versionName, '0.2.0');
    assert.equal(apks[0].versionCode, 4);
    assert.equal(apks[0].applicationId, 'com.knitto.qualitycheck.production');
    assert.equal(apks[0].downloadName, 'quality-check-productionRelease-v0.2.0-4.apk');

    assert.equal(apks[1].appSlug, 'warehouse-scan');
    assert.equal(apks[1].variant, 'stagingDebug');
    assert.equal(apks[1].versionName, '1.0.1');
    assert.equal(apks[1].versionCode, 2);

    assert.equal(apks[2].appSlug, 'quality-check');
    assert.equal(apks[2].variant, 'developmentDebug');

    // Filters
    assert.equal(scanMonorepoApks(root, {app: 'warehouse'}).length, 1);
    assert.equal(scanMonorepoApks(root, {variant: 'release'}).length, 1);
    assert.equal(scanMonorepoApks(root, {app: 'nonexistent'}).length, 0);
  } finally {
    fs.rmSync(root, {recursive: true, force: true});
  }
});

test('helpers formatBytes and buildDownloadFilename sanitize safely', () => {
  assert.equal(formatBytes(500), '500 B');
  assert.equal(formatBytes(1024 * 1024 * 12.5), '12.5 MB');
  assert.equal(
    buildDownloadFilename({
      appSlug: '@knitto/my app',
      variant: 'production/release',
      versionName: '1.2.3',
      versionCode: 9,
    }),
    'knitto-my-app-production-release-v1.2.3-9.apk',
  );
});
