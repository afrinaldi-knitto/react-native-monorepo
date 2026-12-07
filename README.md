# Knitto React Native Base Template

Template boilerplate React Native berbasis React Native **0.87.1** dan React **19** yang dikembangkan oleh Knitto Textile. Template ini dirancang untuk mempermudah dan mempercepat inisialisasi proyek aplikasi mobile berstandar enterprise dengan performa tinggi, New Architecture ready, arsitektur Edge-to-Edge, serta dilengkapi UI Kit dan utilitas bawaan.

---

## 📋 Kebutuhan Sistem (Prerequisites)

Sebelum memulai, pastikan lingkungan pengembangan (development environment) Anda memenuhi persyaratan berikut:

| Kebutuhan | Versi Minimum | Keterangan |
| :--- | :--- | :--- |
| **Node.js** | `>= 22.11.0` (LTS) | React Native 0.87+ mengharuskan penggunaan Node.js LTS modern (Node 22+) |
| **Package Manager** | `PNPM` | Manajemen paket utama proyek ini |
| **Java Development Kit (JDK)** | `OpenJDK 17` | Pastikan environment variable `JAVA_HOME` mengarah ke JDK 17 |
| **Android SDK** | `Platform 35+`, `Build-Tools 37.0.0` | NDK Version: `28.0.13004108` |
| **macOS & Xcode** (Khusus iOS) | `macOS Sonoma/Sequoia`, `Xcode 16+` | Target deployment iOS minimum: **iOS 15.1** |
| **CocoaPods** (Khusus iOS) | `>= 1.15.2` | Dependency manager untuk iOS pods |

> ⚠️ **Catatan Penting Node.js:** React Native versi 0.87.1 telah menghentikan dukungan untuk Node.js versi lama (EOL). Selalu gunakan **Node.js versi 22 LTS**.

---

## 🚀 Instalasi & Setup

### 1. Clone Repository

```bash
git clone https://github.com/knittotextile/knitto-react-native-template.git
cd knitto-react-native-template
```

### 2. Install Dependensi JavaScript

```bash
pnpm install
```

### 3. Konfigurasi Android SDK

Buat file `local.properties` di dalam folder `android/` lalu tentukan path Android SDK Anda:

- **Windows:**
  ```properties
  sdk.dir=C\:\\Users\\{NamaUser}\\AppData\\Local\\Android\\Sdk
  ```
- **macOS / Linux:**
  ```properties
  sdk.dir=/Users/{NamaUser}/Library/Android/sdk
  ```

*Tips:* Anda juga dapat membuka folder `android/` menggunakan **Android Studio**, dan file `local.properties` akan digenerate secara otomatis. Pastikan JDK di Android Studio disetel ke **JDK 17** (*Settings > Build, Execution, Deployment > Build Tools > Gradle > Gradle JDK*).

### 4. Konfigurasi iOS (Khusus macOS)

Pastikan CocoaPods terpasang, lalu jalankan instalasi pod:

```bash
cd ios && pod install && cd ..
```

---

## ⚡ Setup Project Baru (`new-project`)

Template ini dilengkapi script otomatisasi interaktif untuk mengubah nama aplikasi, package identifier, konfigurasi Firebase, dan file environment sesuai proyek Anda:

```bash
pnpm new-project
```

### Fitur yang Dikelola Otomatis oleh Script:
1. **Nama Tampilan (Display Name) & Project Name:**
   - Menyesuaikan nama aplikasi di `app.json`, Android `strings.xml`, dan iOS `Info.plist`.
   - Mengubah kolom `"name"` pada `package.json` persis sesuai nama tampilan proyek.
2. **Kustomisasi Package ID / Bundle Identifier:**
   - Menyediakan opsi konfirmasi default (`com.knitto.<nama>`) atau input custom package ID (contoh: `com.knitto.pos`).
   - Dilengkapi validasi format Java/Kotlin (tidak boleh menggunakan reserved keyword seperti `class`, `package`, dll).
   - Memindahkan struktur folder Kotlin di `android/app/src/main/java/` secara otomatis.
   - Memperbarui `PRODUCT_BUNDLE_IDENTIFIER` di Xcode project untuk build Debug (`.development`) dan Release.
3. **Konfigurasi Firebase Otomatis:**
   - Otomatis membuat `android/app/google-services.json` dan `ios/<ProjectName>/GoogleService-Info.plist` dari file template `.example` jika belum ada.
   - Memperbarui `package_name` dan `BUNDLE_ID` di konfigurasi Firebase sesuai package ID yang dipilih.
4. **Environment Files:**
   - Menginisialisasi file `.env.development`, `.env.production`, dan `.env`.
5. **Otomatisasi `pod install`:**
   - Pada macOS, script otomatis menyinkronkan target CocoaPods setelah perubahan struktur iOS selesai.

> ⚠️ **Catatan:** Script `new-project` hanya perlu dijalankan **satu kali** saat awal inisialisasi proyek baru. Script akan menghapus dirinya sendiri setelah proses selesai agar tidak meninggalkan dependensi yang tidak diperlukan.

---

## 🔑 Konfigurasi Environment & Firebase

### Environment Variables (`.env`)

Template menggunakan `react-native-config` dengan pemisahan environment:
- `.env.development` (untuk development debug)
- `.env.production` (untuk production build)
- `.env` (sinkron dengan environment aktif)

Contoh struktur variabel:
```env
ENV=development
BASE_API_URL=https://jsonplaceholder.typicode.com/
BASE_API_MOCK=https://jsonplaceholder.typicode.com/
DOCUMENTATION_URL=http://dokumentasi.co.id/kat/ui/
```

### Konfigurasi Firebase (Sensitif)

File kredensial Firebase tidak dicatat di Git (`.gitignore`) demi keamanan:
- **Android:** `android/app/google-services.json`
- **iOS:** `ios/<ProjectName>/GoogleService-Info.plist`

Jika Anda tidak menjalankan `pnpm new-project`, Anda dapat menyalin file dummy/template yang sudah disediakan:
```bash
# Android
cp android/app/google-services.json.example android/app/google-services.json

# iOS
cp ios/BaseAppRN/GoogleService-Info.plist.example ios/BaseAppRN/GoogleService-Info.plist
```

---

## 🔄 Konfigurasi OTA Update (`@knittotextile/ota-update`) & On-Demand APK Build

Template ini sudah terintegrasi dengan `@knittotextile/ota-update` (wiring di `MainApplication.kt`, `src/App.tsx`, dan workflow `.github/workflows/build-apk.yml`). Untuk setiap **project baru** yang dibuat dari template ini, ikuti langkah berurutan berikut agar OTA Update dan Build APK dari Dashboard berjalan lancar (jangan gunakan nilai default `BaseAppRN` untuk project baru):

### 1. Sesuaikan Identitas OTA di `.env.development` & `.env.production`

Tambahkan/ubah variabel OTA di kedua file environment sesuai server LAN dan nama aplikasi project Anda:

```env
OTA_SERVER_URL=http://<IP-SERVER-OTA>:<PORT>
OTA_APP_ID=<AppIdProjectBaru>
OTA_CHANNEL=production
```

> ⚠️ **Aturan Penamaan:**
> - `OTA_APP_ID`: unik per aplikasi (hindari spasi, `/`, dan `-android-`).
> - `OTA_CHANNEL`: hanya huruf, angka, `-`, dan `_` (dilarang memakai titik `.` atau spasi).
> - **Jangan** menaruh `OTA_PUBLISH_TOKEN` di `.env.development` atau `.env.production` agar token tidak ikut ter-compile ke dalam APK.

### 2. Inisialisasi `.env.knittoupdater` untuk CLI

Jalankan di root project baru:

```bash
pnpm exec ota-update init
```

Isi `OTA_PUBLISH_TOKEN=<TOKEN_SERVER_OTA>` di file `.env.knittoupdater` (otomatis ter-ignore oleh Git) dan biarkan file tersebut tetap ada untuk kebutuhan perintah `ota-update deploy` dan `ota-update sync-baseline`.

### 3. Pastikan Server OTA Terdaftar di `network_security_config.xml`

Buka `android/app/src/main/res/xml/network_security_config.xml` dan pastikan IP/domain server OTA LAN Anda terdaftar di `<domain-config cleartextTrafficPermitted="true">` jika server menggunakan `http://`.

### 4. Setup GitHub Actions Secrets (Wajib untuk On-Demand Build APK)

Workflow [`.github/workflows/build-apk.yml`](./.github/workflows/build-apk.yml) sudah tersedia di template untuk membangun **Universal Release APK** langsung dari Dashboard OTA Server. Agar workflow dapat berjalan di repository project baru Anda, buka **Repository Project Baru → Settings → Secrets and variables → Actions → New repository secret**, lalu tambahkan:

| Nama Secret | Wajib | Keterangan |
| :--- | :---: | :--- |
| `ENV_DEVELOPMENT` | Ya (untuk flavor `development`) | Isi penuh file `.env.development` project Anda (plain text multiline). |
| `ENV_PRODUCTION` | Ya (untuk flavor `production`) | Isi penuh file `.env.production` project Anda (plain text multiline). |
| `GOOGLE_SERVICES_JSON_BASE64` | Ya (jika tidak di-commit di repo) | File `android/app/google-services.json` milik project baru dalam format base64 satu baris. |
| `GOOGLE_SERVICES_JSON_DEVELOPMENT_BASE64` | Opsional | Override `google-services.json` khusus flavor `development`. |
| `GOOGLE_SERVICES_JSON_PRODUCTION_BASE64` | Opsional | Override `google-services.json` khusus flavor `production`. |
| `ANDROID_KEYSTORE_BASE64` | Opsional (disarankan untuk prod) | File `.keystore`/`.jks` release dalam format base64 satu baris. |
| `ANDROID_KEYSTORE_PASSWORD` | Jika pakai keystore release | Password keystore release. |
| `ANDROID_KEY_ALIAS` | Jika pakai keystore release | Alias key pada keystore release. |
| `ANDROID_KEY_PASSWORD` | Jika pakai keystore release | Password key pada keystore release. |
| `PKG_READ_TOKEN` | Ya (jika pakai package `@knittotextile/*` private) | GitHub PAT dengan scope `read:packages` untuk mengunduh package private `@knittotextile/*` saat CI. |

Cara encode file ke base64 satu baris:
```powershell
# Windows PowerShell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("android\app\google-services.json"))
```
```bash
# Linux / macOS
base64 -w 0 android/app/google-services.json
```

### 5. Daftarkan Repository Project Baru ke Server OTA

Di server `knitto-ota-update-server`:
1. Pastikan `APK_GITHUB_TOKEN` (Fine-grained PAT dengan permission **Actions: Read and write** & **Contents: Read-only**) memiliki akses ke **repository project baru** Anda.
2. Daftarkan mapping `appId` → `owner/repo` di file `.env` server OTA:
   ```env
   APK_GITHUB_REPOS={"<AppIdProjectBaru>":"knittotextile/<nama-repo-baru>"}
   ```
   *(Atau isi `APK_GITHUB_REPO=knittotextile/<nama-repo-baru>` jika server hanya mengelola 1 aplikasi.)*

### 6. Alur Rilis APK & Deploy OTA

```bash
# A. Sebelum build APK baru secara lokal:
pnpm exec ota-update sync-baseline --config .env.production
pnpm buildApkRelease

# B. Deploy update JS/Hermes via OTA (pastikan perubahan sudah di-commit & push ke GitHub agar Build APK On-Demand cocok):
git push origin main
pnpm exec ota-update deploy --config .env.production
```

*(Untuk daftar lengkap properti `KnittoUpdater` dan opsi CLI, lihat dokumentasi `@knittotextile/ota-update`.)*

### 7. Build APK via Jenkins (tag → Synology / OTA)

Selain GitHub Actions on-demand, template menyediakan pipeline Jenkins untuk membangun APK dari **git tag** lalu mengunggah ke server OTA. Panduan lengkap (requirement host, credential GitHub repo + GitHub Packages `@knittotextile/*`, secret `.env` / `google-services.json`, pembuatan job, dan troubleshooting):

→ **[`jenkins/README.md`](./jenkins/README.md)**

---

## 🖥️ Menjalankan & Membangun Aplikasi (Scripts)

Daftar perintah script yang tersedia di `package.json`:

| Perintah | Deskripsi |
| :--- | :--- |
| `pnpm dev` | Menjalankan aplikasi di **Android** (flavor `developmentDebug`, port `8282`) |
| `pnpm dev:ios` | Menjalankan aplikasi di **iOS Simulator/Device** (port `8282`) |
| `pnpm dev:emu` | Menjalankan aplikasi di Android Emulator x86 |
| `pnpm androidProd` | Menjalankan aplikasi di Android dengan flavor `productionDebug` |
| `pnpm start` | Menjalankan Metro Bundler secara independen |
| `pnpm buildApkDev` | Membuat file bundle dan mengompilasi APK Android versi **Development Debug** |
| `pnpm buildApkRelease` | Membuat file bundle dan mengompilasi APK Android versi **Production Release** |
| `pnpm typecheck` | Memeriksa validasi type safety TypeScript (`tsc --noEmit`) |
| `pnpm lint` | Memeriksa kepatuhan kode terhadap aturan ESLint |
| `pnpm lint:fix` | Memperbaiki error linter yang dapat diperbaiki secara otomatis |
| `pnpm check:upgrade` | Menjalankan `typecheck` dan `lint` secara bersamaan |

---

## 🌟 Fitur & Arsitektur Bawaan Template

1. **Edge-to-Edge Ready (Android 15+ & iOS):**
   - Mendukung penuh Android 15 (API 35+) default Edge-to-Edge melalui `enableEdgeToEdge()` di `MainActivity.kt`.
   - Terintegrasi dengan `react-native-safe-area-context` pada layout, BottomBar, BottomSheet, dan Toast sehingga tampilan tidak tertutup oleh Android 3-Button Navigation, Gesture Bar, maupun iOS Home Indicator & Notch.
2. **Chucker Network Inspector:**
   - Terintegrasi pada Android flavor development (`developmentImplementation`). Seluruh HTTP/HTTPS request dapat dipantau langsung melalui notification tray perangkat.
3. **Zebra Enterprise Barcode Scanner:**
   - Terintegrasi dengan `react-native-datawedge-intents` di `index.js` untuk pemindaian hardware barcode scanner Zebra (DataWedge).
4. **Push Notifications:**
   - Didukung oleh `@react-native-firebase/messaging` dan `@notifee/react-native` dengan background notification open handler.
5. **Knitto Camera:**
   - Modul kamera native `@knittotextile/android-camera` untuk Android dan fallback screen yang gracefully handled pada platform iOS.

---

## 📁 Struktur Direktori Proyek

```
/
├─ android/                        # Proyek native Android (Gradle, Kotlin, flavors)
├─ ios/                            # Proyek native iOS (Xcode project, workspace, Podfile)
├─ scripts/                        # Skrip utilitas proyek (new-project.mjs)
├─ src/                            # Source code utama aplikasi
│  ├─ App.tsx                      # Root component, Provider (Redux, Toast, SafeArea, GestureHandler)
│  ├─ assets/                      # Asset statis
│  │  ├─ dummy/                    # Gambar placeholder
│  │  ├─ fonts/                    # Font kustom (OpenSans, SourceSansPro)
│  │  └─ icon/                     # Ikon aplikasi
│  ├─ components/                  # Komponen React yang dapat digunakan kembali
│  │  ├─ layout/                   # Komponen layout (BottomBar, Drawer, TopAppBar)
│  │  └─ ui/                       # UI Kit Knitto (Button, Card, Modal, BottomSheet, dll.)
│  ├─ lib/                         # Custom hooks, helper konstan, dan fungsi utilitas
│  │  ├─ hooks/                    # Hooks global (useAppSelector, usePushNotifications)
│  │  ├─ variables/                # Variabel dan konstanta aplikasi
│  │  └─ utils/                    # Utilitas umum (toast, push-notification, dayjs)
│  ├─ navigations/                 # Konfigurasi React Navigation (Stack, Tab, Drawer)
│  ├─ redux/                       # State management Redux Toolkit & RTK Query
│  │  ├─ api/                      # Service API
│  │  ├─ slice/                    # Redux slices (auth, toast, loading)
│  │  └─ store.ts                  # Konfigurasi Redux Store
│  ├─ screens/                     # Halaman/fitur aplikasi & katalog contoh UI Kit
│  │  ├─ examples/                 # Halaman demo untuk seluruh komponen UI Kit
│  │  ├─ camera/                   # Fitur kamera dan barcode scan
│  │  ├─ home/                     # Halaman home
│  │  ├─ login/                    # Halaman login autentikasi
│  │  └─ timbang-kain/             # Fitur timbang kain
│  ├─ styles/                      # Token styling global (palet warna colors.ts)
│  └─ types/                       # Deklarasi TypeScript global
├─ package.json                    # Dependensi dan scripts
└─ tsconfig.json                   # Konfigurasi TypeScript
```

---

## 🧩 Dokumentasi Komponen UI Kit

Template ini menyediakan katalog UI Kit lengkap yang terletak di `src/components/ui/`. Anda dapat melihat dokumentasi props dan contoh penggunaannya melalui tautan berikut:

- [Badge](./src/components/ui/badge/README.md) — Komponen lencana status dan label
- [Bottom Sheet](./src/components/ui/bottom-sheet/README.md) — Modal slide-up interaktif dengan gesture dan safe area
- [Button](./src/components/ui/button/README.md) — Tombol dengan berbagai varian, ukuran, dan loading state
- [Card](./src/components/ui/card/README.md) — Kontainer kartu konten
- [Checkbox](./src/components/ui/checkbox/README.md) — Pilihan centang formulir
- [Collapse View](./src/components/ui/collapse-view/README.md) — Tampilan akordeon yang dapat dilipat/dibuka
- [Counting Text](./src/components/ui/counting-text/README.md) — Animasi angka berhitung dinamis
- [DatePicker](./src/components/ui/datepicker/README.md) — Pemilih tanggal kalender interaktif
- [Divider](./src/components/ui/divider/README.md) — Garis pemisah horizontal dan vertikal
- [Dropdown](./src/components/ui/dropdown/README.md) — Menu dropdown pilihan
- [Icon](./src/components/ui/icon) — Koleksi ikon SVG terstandardisasi
- [Image Preview](./src/components/ui/image-preview/README.md) — Penampil pratinjau gambar layar penuh
- [KNUI](./src/components/ui/knui/README.md) — Utilitas wrapper UI terintegrasi
- [Loading](./src/components/ui/loading) — Indikator overlay loading spinner
- [Marquee Text](./src/components/ui/marquee-text/README.md) — Teks berjalan otomatis horizontal
- [Modal](./src/components/ui/modal/README.md) — Dialog modal serbaguna
- [Radio](./src/components/ui/radio/README.md) — Pilihan radio button
- [Select](./src/components/ui/select/README.md) — Selektor modal formulir
- [Spacer](./src/components/ui/spacer/README.md) — Pengatur jarak fleksibel antar elemen
- [Swipe Actions](./src/components/ui/swipe-actions/README.md) — Aksi geser baris list interaktif
- [Switch](./src/components/ui/switch/README.md) — Saklar toggle on/off
- [Table](./src/components/ui/table/README.md) — Tabel data responsif
- [Text Input](./src/components/ui/text-input/README.md) — Input field teks lengkap dengan validasi dan ikon
- [Toast](./src/components/ui/toast/README.md) — Notifikasi toast mengambang terintegrasi safe area
- [Typography](./src/components/ui/typography/README.md) — Komponen tipografi dengan hirarki font Knitto
- [Video Preview](./src/components/ui/video-preview/README.md) — Penampil pratinjau video interaktif

---

## 📖 Panduan Tambahan

- [➡️ Panduan Konfigurasi Navigasi (React Navigation)](./src/navigations/README.md)
- [➡️ Panduan Variabel & Nilai Konstan Global](./src/lib/variables/README.md)
- [➡️ Katalog Layar Contoh Implementasi UI Kit](./src/screens/examples)
