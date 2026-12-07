#!/usr/bin/env node
/**
 * Bootstrap app baru di monorepo dari shell template (default: apps/warehouse-scan).
 * Research prototype — ganti scripts/new-project.mjs (single-repo).
 *
 * Usage:
 *   pnpm new-app
 *   pnpm new-app --slug inventory-pick --display "Inventory Pick" --android-id com.knitto.inventorypick
 */
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {createInterface} from 'readline';
import {execSync} from 'child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const DEFAULT_TEMPLATE = 'warehouse-scan';

const JAVA_KOTLIN_KEYWORDS = new Set([
  'abstract', 'assert', 'boolean', 'break', 'byte', 'case', 'catch', 'char', 'class',
  'const', 'continue', 'default', 'do', 'double', 'else', 'enum', 'extends', 'final',
  'finally', 'float', 'for', 'goto', 'if', 'implements', 'import', 'instanceof', 'int',
  'interface', 'long', 'native', 'new', 'package', 'private', 'protected', 'public',
  'return', 'short', 'static', 'strictfp', 'super', 'switch', 'synchronized', 'this',
  'throw', 'throws', 'transient', 'try', 'void', 'volatile', 'while',
  'as', 'fun', 'in', 'is', 'val', 'var', 'when', 'object', 'null', 'true', 'false',
]);

const toKebabCase = str =>
  str
    .trim()
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .toLowerCase()
    .replace(/^-+|-+$/g, '');

const toPascalCase = str =>
  str
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');

const toAndroidIdSegment = str => str.toLowerCase().replace(/[^a-z0-9]/g, '');

const parseArgs = argv => {
  const out = {};
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--slug') out.slug = argv[++i];
    else if (a === '--display') out.display = argv[++i];
    else if (a === '--android-id') out.androidId = argv[++i];
    else if (a === '--template') out.template = argv[++i];
    else if (a === '--version') out.version = argv[++i];
    else if (a === '--version-code') out.versionCode = Number(argv[++i]);
  }
  return out;
};

const ask = (rl, q, fallback = '') =>
  new Promise(resolve => {
    const hint = fallback ? ` (${fallback})` : '';
    rl.question(`${q}${hint}: `, answer => {
      resolve((answer || fallback).trim());
    });
  });

const validateAndroidId = id => {
  if (!/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(id)) {
    return 'android-id harus format Java package (contoh: com.knitto.myapp)';
  }
  for (const seg of id.split('.')) {
    if (JAVA_KOTLIN_KEYWORDS.has(seg)) {
      return `Segmen android-id tidak boleh keyword: ${seg}`;
    }
  }
  return null;
};

const replaceInFile = (filePath, pairs) => {
  if (!fs.existsSync(filePath)) return;
  let text = fs.readFileSync(filePath, 'utf8');
  for (const [from, to] of pairs) {
    text = text.split(from).join(to);
  }
  fs.writeFileSync(filePath, text);
};

const walkFiles = dir => {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['node_modules', 'build', '.gradle', 'Pods', 'DerivedData'].includes(entry.name)) {
        continue;
      }
      out.push(...walkFiles(full));
    } else {
      out.push(full);
    }
  }
  return out;
};

const main = async () => {
  const args = parseArgs(process.argv.slice(2));
  const rl = createInterface({input: process.stdin, output: process.stdout});

  try {
    const display =
      args.display ||
      (await ask(rl, 'Display name app baru', 'New Knitto App'));
    const slug =
      args.slug ||
      (await ask(rl, 'Slug folder (kebab-case)', toKebabCase(display)));
    const androidId =
      args.androidId ||
      (await ask(
        rl,
        'Android applicationId',
        `com.knitto.${toAndroidIdSegment(slug)}`,
      ));
    const template = args.template || DEFAULT_TEMPLATE;
    const version = args.version || '0.1.0';
    const versionCode = Number.isFinite(args.versionCode) ? args.versionCode : 1;

    const androidErr = validateAndroidId(androidId);
    if (androidErr) {
      console.error(androidErr);
      process.exit(1);
    }

    const kebab = toKebabCase(slug);
    const pascal = toPascalCase(kebab);
    const pkgName = `@knitto/${kebab}`;
    const templateDir = path.join(rootDir, 'apps', template);
    const destDir = path.join(rootDir, 'apps', kebab);

    if (!fs.existsSync(templateDir)) {
      console.error(`Template tidak ditemukan: apps/${template}`);
      process.exit(1);
    }
    if (fs.existsSync(destDir)) {
      console.error(`App sudah ada: apps/${kebab}`);
      process.exit(1);
    }

    console.log(`Menyalin shell dari apps/${template} → apps/${kebab} ...`);
    execSync(
      [
        'rsync',
        '-a',
        "--exclude 'node_modules'",
        "--exclude 'android/.gradle'",
        "--exclude 'android/app/build'",
        "--exclude 'android/build'",
        "--exclude 'ios/Pods'",
        "--exclude 'ios/build'",
        "--exclude '.env*'",
        `"${templateDir}/"`,
        `"${destDir}/"`,
      ].join(' '),
      {stdio: 'inherit', shell: true},
    );

    const pkgPath = path.join(destDir, 'package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    const oldPkgName = pkg.name;
    pkg.name = pkgName;
    pkg.version = version;
    pkg.versionCode = versionCode;
    fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);

    fs.writeFileSync(
      path.join(destDir, 'app.json'),
      `${JSON.stringify({name: pascal, displayName: display}, null, 2)}\n`,
    );

    // Infer old android id from template package.json path / gradle
    const templateGradle = fs.readFileSync(
      path.join(templateDir, 'android/app/build.gradle'),
      'utf8',
    );
    const oldIdMatch = templateGradle.match(/applicationId\s+"([^"]+)"/);
    const oldAndroidId = oldIdMatch?.[1] || 'com.knitto.warehousescan';
    const oldPascal =
      JSON.parse(fs.readFileSync(path.join(templateDir, 'app.json'), 'utf8'))
        .name || 'WarehouseScan';

    replaceInFile(path.join(destDir, 'android/settings.gradle'), [
      [`rootProject.name = '${oldPascal}'`, `rootProject.name = '${pascal}'`],
    ]);
    replaceInFile(path.join(destDir, 'android/app/build.gradle'), [
      [oldAndroidId, androidId],
    ]);
    replaceInFile(path.join(destDir, 'android/app/src/main/res/values/strings.xml'), [
      [/>.*</, `>${display}<`],
    ]);
    // safer strings rewrite
    fs.writeFileSync(
      path.join(destDir, 'android/app/src/main/res/values/strings.xml'),
      `<resources>\n    <string name="app_name">${display}</string>\n</resources>\n`,
    );

    const oldJavaRel = oldAndroidId.split('.').join(path.sep);
    const newJavaRel = androidId.split('.').join(path.sep);
    const oldJavaDir = path.join(destDir, 'android/app/src/main/java', oldJavaRel);
    const newJavaDir = path.join(destDir, 'android/app/src/main/java', newJavaRel);
    if (fs.existsSync(oldJavaDir) && oldJavaDir !== newJavaDir) {
      fs.mkdirSync(path.dirname(newJavaDir), {recursive: true});
      fs.renameSync(oldJavaDir, newJavaDir);
    }
    for (const file of walkFiles(newJavaDir)) {
      if (!file.endsWith('.kt') && !file.endsWith('.java')) continue;
      replaceInFile(file, [
        [`package ${oldAndroidId}`, `package ${androidId}`],
        [`"${oldPascal}"`, `"${pascal}"`],
      ]);
    }

    fs.writeFileSync(
      path.join(destDir, 'SHELL.md'),
      `# Shell app: ${kebab}\n\nBootstrap dari \`apps/${template}\` via \`pnpm new-app\`.\nPackage: \`${pkgName}\` · version ${version} (${versionCode}) · ${androidId}\n`,
    );

    // Light text replace for leftover template names in common configs
    for (const file of walkFiles(destDir)) {
      if (!/\.(gradle|xml|kt|java|json|md|tsx?|js)$/.test(file)) continue;
      replaceInFile(file, [
        [oldPkgName, pkgName],
        [oldAndroidId, androidId],
      ]);
    }

    console.log('\nSelesai.');
    console.log(`  folder     : apps/${kebab}`);
    console.log(`  package    : ${pkgName}`);
    console.log(`  app.json   : ${pascal} / ${display}`);
    console.log(`  androidId  : ${androidId}`);
    console.log(`  version    : ${version} (${versionCode}) — independen per app`);
    console.log('\nLanjut:');
    console.log('  1) pnpm install (dari root)');
    console.log(`  2) pnpm --filter ${pkgName} start`);
    console.log(
      `  3) Jenkins tag contoh: ${kebab}/v0.1.0-staging + credential google-services-json-${kebab}`,
    );
  } finally {
    rl.close();
  }
};

main().catch(err => {
  console.error(err);
  process.exit(1);
});
