# Jenkins — Build APK via Git Tag (Monorepo)

Pipeline Android-only untuk monorepo produk (lihat juga [docs/MONOREPO-RESEARCH.md](../docs/MONOREPO-RESEARCH.md)).

Folder `jenkins/` berisi **referensi** Jenkinsfile + script helper. Mode yang direkomendasikan untuk Jenkins lokal: tempel isi `Jenkinsfile.apk-*` ke **Pipeline script** di UI job.

```text
jenkins/
  Jenkinsfile.apk-staging      ← salin ke job staging
  Jenkinsfile.apk-production   ← salin ke job production
  scripts/                     ← helper uji lokal (opsional)
  README.md                    ← dokumen ini
```

---

## Ringkasan alur (monorepo)

```text
git tag warehouse-scan/v1.2.3-staging
        │
        ▼
Jenkins job (TAG_NAME + APP_NAME)
  → assert slug tag == APP_NAME
  → checkout tag
  → tulis .npmrc di root (GitHub Packages)
  → tulis apps/<slug>/.env.* + google-services.json (credential per-app)
  → pnpm install (root)
  → cd apps/<slug>/android && gradlew assemble*Release
  → upload multipart ke OTA / Synology (OTA_APP_ID per app)
  → bersihkan secret + workspace
```

| Parameter | Contoh | Ketentuan |
| --- | --- | --- |
| `TAG_NAME` | `warehouse-scan/v1.0.0-staging` | Opsi B: `<slug>/vX.Y.Z-(staging\|production)` |
| `APP_NAME` | `warehouse-scan` | Choice: `warehouse-scan`, `timbang-kain`, `quality-check` |

| App slug | OTA_APP_ID (contoh riset) | Credential env | Credential google-services |
| --- | --- | --- | --- |
| `warehouse-scan` | `WarehouseScan` | `env-*-warehouse-scan` | `google-services-json-warehouse-scan` |
| `timbang-kain` | `TimbangKain` | `env-*-timbang-kain` | `google-services-json-timbang-kain` |
| `quality-check` | `QualityCheck` | `env-*-quality-check` | `google-services-json-quality-check` |

Versi APK dari **manifest per app** (`apps/<slug>/package.json` → `version` / `versionCode`), independen antar app.

---

## 1) Requirement host Jenkins (agent Windows)

Pasang di mesin yang menjalankan Jenkins service, lalu pastikan bisa dipanggil dari konteks **akun service Jenkins** (sering `LocalSystem`).

| Komponen | Versi / catatan |
| --- | --- |
| **Git** | `git.exe` di PATH Machine |
| **Node.js** | `>= 22.11` (disarankan LTS yang dipakai template) |
| **pnpm** | via Corepack (`corepack enable`) |
| **JDK** | **17** — `JAVA_HOME` Machine mengarah ke JDK 17 |
| **Android SDK** | Platform sesuai project (template: 35+), Build-Tools, NDK sesuai `android/` |
| **ANDROID_HOME** / **ANDROID_SDK_ROOT** | Machine env ke root SDK |
| **curl.exe** | Bawaan Windows 10+ (dipakai upload multipart; **jangan** andalkan `Invoke-RestMethod -Form` — itu PowerShell 7 saja) |
| **Jenkins plugins** | Pipeline, Credentials Binding, Git, Workspace Cleanup (`cleanWs`) |

### Environment Machine (bukan di pipeline)

Set di **System Properties → Environment Variables → System variables** (atau setara), lalu **restart service Jenkins**:

| Variabel | Contoh |
| --- | --- |
| `JAVA_HOME` | `C:\Program Files\Eclipse Adoptium\jdk-17...` |
| `ANDROID_HOME` | `C:\Android\Sdk` |
| `ANDROID_SDK_ROOT` | sama dengan `ANDROID_HOME` |
| `Path` | tambahkan Git `cmd`, Node, `%JAVA_HOME%\bin`, `%ANDROID_HOME%\platform-tools`, `%ANDROID_HOME%\cmdline-tools\latest\bin` |

Pipeline **tidak** mengisi ulang variabel tersebut — jika build Gradle jalan tanpa set di Jenkinsfile, konfigurasi Machine sudah cukup.

### Plugin Jenkins yang dibutuhkan

1. **Pipeline**
2. **Credentials Binding**
3. **Git**
4. **Workspace Cleanup** (step `cleanWs`)

---

## 2) Credential Jenkins (System → Global)

Buka **Manage Jenkins → Credentials → System → Global credentials (unrestricted) → Add Credentials**.

> **Penting:** credential harus di scope **Global (System)**, bukan hanya di user Anda. Service Jenkins / agent sering tidak melihat credential “user scope”.

Gunakan **ID tepat** seperti di tabel (ID yang dipanggil `credentialsId` di Jenkinsfile). Untuk project turunan, boleh menambah sufiks per app (lalu sesuaikan Jenkinsfile), atau pakai ID yang sama jika satu Jenkins hanya membangun satu app.

### Ringkasan credential

| ID (disarankan) | Kind (tipe di UI) | Dipakai untuk | Channel |
| --- | --- | --- | --- |
| `github-repo-pat` | **Username with password** | `git clone` / checkout tag repo **private** | staging + production |
| `github-packages-token` | **Secret text** | Auth **GitHub Packages** (`@knittotextile/*`) saat generate `.npmrc` + `pnpm install` | staging + production |
| `env-development` | **Secret file** | Isi file `.env.development` project | staging |
| `env-production` | **Secret file** | Isi file `.env.production` project | production |
| `google-services-json` | **Secret file** | File `android/app/google-services.json` | staging + production |
| `ota-publish-token` | **Secret text** | Bearer token upload API OTA (`OTA_PUBLISH_TOKEN` di server) | staging + production |

---

## 3) Detail tiap credential

### 3.1 `github-repo-pat` — Username with password

| Field UI | Isi |
| --- | --- |
| Kind | **Username with password** |
| Username | username GitHub (atau `x-access-token` / `git` — yang penting password = PAT) |
| Password | **Personal Access Token** GitHub yang bisa **clone** repo project |
| ID | `github-repo-pat` |

**PAT apa yang dipakai?**

- Repo **private** org: Fine-grained PAT dengan akses repo tersebut, permission **Contents: Read**, atau classic PAT dengan `repo`.
- Repo **public**: tetap bisa pakai PAT kosong/minimal, tapi menyiapkan credential yang sama menyederhanakan template.

Credential ini **hanya** untuk Git SCM checkout, **bukan** untuk npm registry.

### 3.2 `github-packages-token` — Secret text (wajib untuk package internal)

Template / project Knitto memakai package private di `package.json`, misalnya:

- `@knittotextile/ota-update`
- `@knittotextile/android-camera`
- (dan package `@knittotextile/*` lain)

Registry: `https://npm.pkg.github.com` (lihat `.npmrc.example`).

| Field UI | Isi |
| --- | --- |
| Kind | **Secret text** |
| Secret | PAT GitHub dengan scope **`read:packages`** (dan SSO org di-authorize jika org memakai SAML) |
| ID | `github-packages-token` |

Pipeline **tidak** meng-commit `.npmrc`. Tiap build:

1. Menulis `.npmrc` sementara di workspace dari token ini.
2. Menjalankan `pnpm install --frozen-lockfile`.
3. Menghapus `.npmrc` di `post`.

**Bolehkah satu PAT untuk repo + packages?** Boleh secara teknis (satu PAT punya `repo` + `read:packages`), tetapi **disarankan memisah** ID credential:

- `github-repo-pat` → clone
- `github-packages-token` → npm

agar rotasi / least-privilege lebih mudah. Jika terpaksa satu token, isi nilai yang sama ke kedua credential.

**Developer lokal:** salin `.npmrc.example` → `.npmrc` dan isi token pribadi (file `.npmrc` di-gitignore). Jangan commit token.

### 3.3 `env-development` / `env-production` — Secret file

| Field UI | Isi |
| --- | --- |
| Kind | **Secret file** |
| File | Unggah isi penuh `.env.development` atau `.env.production` project Anda |
| ID | `env-development` atau `env-production` |

File ini berisi `OTA_SERVER_URL`, `OTA_APP_ID`, `BASE_API_URL`, dll. **Jangan** taruh `OTA_PUBLISH_TOKEN` di dalamnya (token publish hanya untuk CI upload / CLI laptop, bukan untuk dibundle ke APK).

Staging job memakai `env-development` → ditulis sebagai `.env.development` + `.env` + `ENVFILE=.env.development`.  
Production job memakai `env-production` → analog.

### 3.4 `google-services-json` — Secret file

| Field UI | Isi |
| --- | --- |
| Kind | **Secret file** |
| File | `android/app/google-services.json` milik project (Firebase) |
| ID | `google-services-json` |

File ini tidak di-commit (lihat `.gitignore`). Pipeline menyalin ke `android/app/google-services.json` sebelum Gradle, lalu menghapusnya di `post`.

Jika development dan production memakai file Firebase berbeda, buat dua Secret file (mis. `google-services-json-development` / `-production`) dan sesuaikan `credentialsId` di Jenkinsfile.

### 3.5 `ota-publish-token` — Secret text

| Field UI | Isi |
| --- | --- |
| Kind | **Secret text** |
| Secret | Nilai sama dengan `OTA_PUBLISH_TOKEN` di server OTA |
| ID | `ota-publish-token` |

Dipakai header: `Authorization: Bearer <token>` ke  
`POST {OTA_BASE_URL}/v1/admin/apps/{OTA_APP_ID}/apk-share/upload`.

---

## 4) Buat job Jenkins (step by step)

Ulangi dua kali: satu staging, satu production (beda script + parameter).

### 4.1 New Item

1. **New Item** → nama contoh: `<appId-lowercase>-apk-staging` / `...-apk-production`
2. Type: **Pipeline** → OK

### 4.2 General — parameter

Centang **This project is parameterized** → **Add Parameter** → **String Parameter**:

| Field | Staging | Production |
| --- | --- | --- |
| Name | `TAG_NAME` | `TAG_NAME` |
| Default Value | (kosong atau contoh `v1.0.0-staging`) | `v1.0.0-production` |
| Description | Tag git format `vX.Y.Z-staging` | `vX.Y.Z-production` |

### 4.3 Pipeline definition

1. Definition: **Pipeline script**
2. Buka file:
   - Staging → [`Jenkinsfile.apk-staging`](./Jenkinsfile.apk-staging)
   - Production → [`Jenkinsfile.apk-production`](./Jenkinsfile.apk-production)
3. Salin seluruh isi ke kotak Script
4. **Edit blok `environment { }`** sebelum Save:

| Variabel | Arti |
| --- | --- |
| `OTA_APP_ID` | App ID terdaftar di dashboard OTA (sama dengan di `.env`) |
| `OTA_BASE_URL` | Base URL HTTP server OTA (tanpa slash akhir) |
| `REPO_URL` | URL HTTPS repo GitHub project ini |
| `APK_GLOB` | Glob output APK (default template sudah sesuai flavor) |
| `OVERWRITE` | `false` / `true` — timpa APK versi sama di Synology |
| `CHANNEL` | Sudah hardcode per file (`staging` / `production`) |

5. Save

### Alternatif: Pipeline script from SCM

Jika ingin Jenkins membaca Jenkinsfile dari repo:

1. Definition: **Pipeline script from SCM**
2. SCM: Git → `REPO_URL` + credential `github-repo-pat`
3. Script Path: `jenkins/Jenkinsfile.apk-staging` (atau production)
4. Tetap sediakan parameter `TAG_NAME`; pastikan checkout di pipeline mengarah ke tag tersebut (Jenkinsfile referensi sudah memakai `params.TAG_NAME`)

Untuk Jenkins lokal uji coba, **Pipeline script** (tempel) biasanya lebih sederhana.

---

## 5) Siapkan server OTA

Di host OTA (contoh env server):

```env
OTA_PUBLISH_TOKEN=...          # = credential ota-publish-token
OTA_APK_SHARE_ROOT=\\host\share\...
OTA_APK_PACKAGE_MAP={"YourAppId":"com.knitto.yourapp"}
```

Pastikan `applicationId` Android cocok dengan map, dan akun yang menjalankan OTA bisa menulis ke share Synology.

---

## 6) Menjalankan build

1. Di repo project: bump `versionName` / `versionCode` → commit → push
2. Buat & push tag:
   ```bash
   git tag v1.0.0-staging
   git push origin v1.0.0-staging
   ```
3. Di Jenkins: buka job → **Build with Parameters** → isi `TAG_NAME` = `v1.0.0-staging` → Build
4. Setelah sukses: Dashboard OTA → app → **APK Library** → file channel `staging` muncul
5. **Lock Minimal Versi APK** tetap **manual** di dashboard (pipeline tidak mengunci)

Jika upload gagal karena versi sudah ada: set `OVERWRITE = 'true'` sekali jalan, atau hapus dari Library lalu build ulang.

---

## 7) Apa yang dilakukan tiap stage

| Stage | Fungsi |
| --- | --- |
| Assert tag | Validasi format `TAG_NAME` |
| Checkout tag | `cleanWs` + clone tag dengan `github-repo-pat` |
| Generate `.npmrc` | Auth GitHub Packages untuk `@knittotextile/*` |
| Write env + google-services | Secret file → workspace (tidak di Git) |
| Install JS deps | `pnpm install --frozen-lockfile` |
| Build APK | `gradlew assembleDevelopmentRelease` atau `assembleProductionRelease` |
| Upload | `curl.exe` multipart ke API OTA |
| `post` | Hapus secret; `cleanWs` kosongkan workspace job |

Satu job = **satu folder workspace**. Build berikutnya memakai folder yang sama (bukan salinan per nomor build). Log per nomor build tetap di `jobs/<nama>/builds/`.

Cache global Gradle (`~\.gradle` milik akun service) dan pnpm store **tidak** dihapus pipeline — itu mempercepat build berikutnya.

---

## 8) Script helper (opsional)

Tanpa Jenkins, untuk uji cepat di laptop:

```powershell
.\jenkins\scripts\assert-release-tag.ps1 -Tag "v1.0.0-staging" -Channel staging
.\jenkins\scripts\upload-apk-to-ota.ps1 `
  -OtaBaseUrl "http://192.168.x.x:PORT" `
  -PublishToken $env:OTA_PUBLISH_TOKEN `
  -AppId "YourAppId" `
  -Channel "staging" `
  -ApkPath "C:\path\to\app.apk"
```

---

## 9) Troubleshooting

| Gejala | Perbaikan |
| --- | --- |
| `git` / `node` / `java` not found | PATH / JAVA_HOME Machine + restart Jenkins |
| Credential not found | Pindahkan ke **System → Global**; samakan ID |
| `401` / fail `pnpm install` `@knittotextile/*` | PAT `read:packages` + authorize SSO; cek `.npmrc` ter-generate |
| `google-services.json` missing | Secret file `google-services-json` |
| `Invoke-RestMethod -Form` error | Pakai Jenkinsfile yang upload via **curl.exe** (sudah di template ini) |
| Upload `apk_exists` | `OVERWRITE=true` atau hapus di Library |
| `package_mismatch` | Samakan applicationId dengan `OTA_APK_PACKAGE_MAP` |
| Disk penuh | `cleanWs` di `post` + kurangi `numToKeepStr`; cache `\.gradle` bersihkan manual sesekali |

---

## 10) Checklist project baru dari template

Setelah `pnpm new-project` / clone repo turunan:

- [ ] Ganti `OTA_APP_ID`, `REPO_URL`, `OTA_BASE_URL` di kedua Jenkinsfile (atau di script job)
- [ ] Buat 6 credential (atau set yang relevan) di Jenkins Global
- [ ] Daftarkan app + package map di server OTA
- [ ] Job staging + production + parameter `TAG_NAME`
- [ ] Tag uji `vX.Y.Z-staging` → Build with Parameters → cek APK Library
