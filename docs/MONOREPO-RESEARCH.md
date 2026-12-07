# Monorepo research prototype (belum ditetapkan production)

Dokumen ini merangkum keputusan riset dan status prototipe lokal.
**Tidak ada git add / commit / push / PR** untuk fase riset ini.

## Keputusan yang dikunci

| # | Keputusan |
|---|---|
| 1 | 3 slug contoh: `warehouse-scan`, `timbang-kain`, `quality-check` |
| 2 | Jenkins **Android only** |
| 3 | Repo = **monorepo produk** (bukan template fork per app) |
| 4 | Shared awal: **`@knitto/ui` + `@knitto/styles`** |
| 5 | 3 credential `google-services-json-<slug>` |
| 6 | 3 `OTA_APP_ID`: `WarehouseScan`, `TimbangKain`, `QualityCheck` |
| 7 | Tag **opsi B**: `<slug>/vX.Y.Z-staging\|production` |
| 8 | `scripts/new-project.mjs` diganti **`scripts/new-app.mjs`** |
| 9 | Versioning **independen per app** (`package.json` + `versionCode`) |
| 10 | App baru mulai dari **shell template** (copy scaffold, bukan port fitur) |

## Stack

- **pnpm workspaces** (`apps/*`, `packages/*`) + `nodeLinker: hoisted` di `pnpm-workspace.yaml`
- **Turborepo** (`turbo.json`) untuk lint / typecheck / test
- Bare **React Native Community CLI** (bukan Expo / Nx)

## Struktur

```text
apps/
  warehouse-scan/     # @knitto/warehouse-scan  v1.0.1 (2)  com.knitto.warehousescan
  timbang-kain/       # @knitto/timbang-kain    v0.1.0 (1)  com.knitto.timbangkain
  quality-check/      # @knitto/quality-check   v0.1.0 (1)  com.knitto.qualitycheck
packages/
  styles/             # @knitto/styles
  ui/                 # @knitto/ui (independen, peer: react, RN, …)
  utils/              # @knitto/utils (calculate-row-height, format-counting-number, show-native-toast, dayjs-setup)
jenkins/              # 2 job × parameter APP_NAME + TAG_NAME opsi B
scripts/new-app.mjs
```

## Jenkins (ringkas)

- Job staging/production: parameter `TAG_NAME` + `APP_NAME`
- Validasi: slug di tag **=** `APP_NAME`
- Install: `pnpm install` di **root**
- Build: `apps\%APP_NAME%\android` → `gradlew assemble*Release`
- Secrets:
  - `env-development-<slug>` / `env-production-<slug>`
  - `google-services-json-<slug>`
- Map OTA di Jenkinsfile (contoh riset di atas)

Contoh tag: `warehouse-scan/v1.2.0-staging`

## Temuan / status teknis (pasca P0–P5)

1. **Shared packages sudah independen** — `@knitto/styles`, `@knitto/utils`, dan `@knitto/ui` tidak lagi mengimpor `@/`, `apps/*`, `react-redux`, `toast-slice`, maupun `react-native-config`. Toast memakai Context internal `@knitto/ui`; `Knui` & `ImagePreview` memakai props/callback opsional; `dayjs-setup` & util murni dipindah ke `@knitto/utils`.
2. **Import app sudah dimigrasi** — ke-3 app memakai `@knitto/ui`, `@knitto/styles`, `@knitto/utils` secara langsung (shim alias `@/components/ui` dan `@/styles` sudah dihapus dari `babel.config.js` & `tsconfig.json`).
3. **iOS naming** — folder/target `BaseAppRN` di `ios/` belum di-rename penuh (Jenkins Android-only; iOS rename = follow-up).
4. **`pnpm install` + Metro + Gradle** — `pnpm install` (lockfile ter-update), Metro Android bundle (`warehouse-scan`), dan konfigurasi Android Gradle (`./gradlew :app:tasks` di ke-3 app) sudah berjalan sukses.
5. **Sisa eksternal/pre-existing** — `@knittotextile/ota-update` di `node_modules` masih memicu 9 error `tsc` (`btoa`, `Buffer`, `cache`, `body`); `__tests__/App.test.tsx` di ke-3 app gagal di Jest karena `react-native-config` (`RNCConfigModule`) belum di-mock di setup Jest.
6. **Duplikasi shell** — `timbang-kain` & `quality-check` masih salinan penuh template (termasuk contoh screen). Itu disengaja sebagai shell bootstrap; prune screen per produk belakangan.

## Cara evaluasi lokal (tanpa git)

```bash
# 1) Pastikan .npmrc lokal punya token @knittotextile (dari .npmrc.example)
pnpm install

# 2) JS checks per app / turbo
pnpm typecheck
pnpm --filter @knitto/warehouse-scan start

# 3) Android (dari root)
pnpm --filter @knitto/warehouse-scan dev

# 4) App baru dari shell
pnpm new-app --slug demo-app --display "Demo App"
```

## Hasil verifier / security (prototipe)

| Area | Status |
|---|---|
| Layout `apps/*` + `packages/*` + path Gradle → root `node_modules` | **OK** (`./gradlew :app:tasks` sukses di ke-3 app) |
| Tag assert opsi B | **OK** |
| `pnpm install` / lockfile workspace | **OK** |
| Metro bundle Android (`warehouse-scan`) | **OK** (resolve `@knitto/ui`, `@knitto/styles`, `@knitto/utils`) |
| `pnpm run lint` (6/6 paket via Turbo) | **PASS** (0 error, 0 warning) |
| Typecheck packages (`styles`, `utils`, `ui`) | **PASS** (3/3 paket, 0 error) |
| Typecheck apps (`apps/*/src/**`) | **0 error** di kode app; 9 error eksternal di `node_modules/@knittotextile/ota-update` |
| Jest tests | `api-meta.test.ts` & `use-login.test.ts` **PASS**; `__tests__/App.test.tsx` **FAIL** (`RNCConfigModule` belum di-mock) |
| UI ↔ redux/lib coupling | **Selesai dilepas** (`packages/*` independen) |
| Secret per-app di Jenkinsfile | OK; README harus selalu pakai ID ber-slug |
| OTA `http://` + Bearer token | High pre-existing — wajib HTTPS sebelum produksi |
| Satu `ota-publish-token` untuk 3 app | High operasional — pertimbangkan token/scope per app |

## Kriteria go / no-go (usulan)

**Go** jika: `pnpm install` sukses (lockfile baru), Metro resolve `@knitto/ui` + `@/…`, satu APK staging Jenkins untuk satu slug, dan hutang UI↔redux punya rencana jelas.

**No-go / tunda** jika: autolinking/Gradle gagal berulang karena hoist, atau coupling UI↔redux terlalu mahal untuk diekstrak (alternatif: monorepo hanya `apps/*` dulu tanpa extract UI).

**Catatan riset:** tidak ada `git add` / commit / push / PR dari sesi ini.
