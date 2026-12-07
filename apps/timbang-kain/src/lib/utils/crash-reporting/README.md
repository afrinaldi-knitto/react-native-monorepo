# Firebase Crashlytics

## Checklist adopter

1. Buat proyek Firebase dan tambahkan **Android** `google-services.json` serta **iOS** `GoogleService-Info.plist` (gunakan file `.example` sebagai referensi).
2. Di macOS: `cd ios && pod install` agar `@react-native-firebase/crashlytics` ter-link.
3. Build variant **release**, misalnya `developmentRelease` atau `productionRelease` (build debug **tidak** mengirim event).
4. Upload source map JS setelah build release (Android):

   ```bash
   pnpm uploadSourcemap
   ```

   Set `CRASHLYTICS_VARIANT` jika tidak memakai `productionRelease` (lihat `scripts/upload-sourcemaps.mjs`). Package dan App ID diambil dari `build.gradle` (termasuk suffix flavor production opsional) + `google-services.json` — selaras dengan `pnpm new-project`.

5. iOS: aktifkan upload dSYM Crashlytics sesuai [React Native Firebase — Crashlytics](https://rnfirebase.io/crashlytics/usage).

## Verifikasi

1. Install build **release** di perangkat.
2. Login — di Firebase, user Crashlytics harus memakai **username** sebagai user ID.
3. Picu error yang ditangani dan menampilkan toast — cek non-fatal di dashboard.
4. Opsional: paksa crash native/JS sesuai dokumentasi Firebase di build QA yang terkontrol.

## API

Import hanya dari `@/lib/utils/crash-reporting` — **jangan** import `@react-native-firebase/crashlytics` di screen atau hook.

| Fungsi                                 | Kapan dipakai                                                    |
| -------------------------------------- | ---------------------------------------------------------------- |
| `logBreadcrumb(message)`               | Aksi domain penting (scan, submit, …)                            |
| `recordDomainFailure(scope, error?)`   | **`catch` yang menampilkan toast error** ke user                 |
| `setCrashlyticsUser(username \| null)` | Setelah login / saat logout (template mengikat login + `logout`) |

Error API dilaporkan otomatis dari `createBaseService` (5xx, timeout, network, 4xx kecuali 401).

Breadcrumb navigasi otomatis dari `root-navigation` (nama route + params yang diserialisasi).

## PII dan route params

Breadcrumb menyertakan **semua route params** (JSON). Jangan kirim password, token, atau data pribadi lewat navigation params. Utamakan ID opaque.

Jangan log: password, token, `Authorization`, isi body request/response penuh.

Nama key atribut yang dilarang tercantum di `constants.ts` untuk dokumentasi; sanitasi di tempat pemanggilan.

## Contoh

```ts
import {logBreadcrumb, recordDomainFailure} from '@/lib/utils/crash-reporting';

logBreadcrumb('scan:barcode_submitted');

try {
  await submit();
} catch (error) {
  recordDomainFailure('order_submit', error);
  showToast(getErrorMessage(error));
}
```
