# Storage (AsyncStorage)

Modul ini adalah satu-satunya entry point penyimpanan lokal di aplikasi. Dipakai lewat `@/lib/storage/async-storage`.

## Setup

```ts
// src/lib/storage/async-storage.ts
import {createAsyncStorage} from '@react-native-async-storage/async-storage';

export const storage = createAsyncStorage('mainStorage');
```

`createAsyncStorage(databaseName)` (AsyncStorage **v3**) membuat instance terisolasi per nama database. Gunakan instance `storage` yang diekspor — jangan buat instance baru di layar/hook kecuali ada alasan domain yang jelas.

## API yang dipakai di proyek

Semua method bersifat **async** (`Promise`). Tidak ada API sinkron seperti MMKV (`getString` / `set` / `remove`).

| Method | Kegunaan |
| --- | --- |
| `await storage.getItem(key)` | Baca string; `null` jika kunci tidak ada |
| `await storage.setItem(key, value)` | Tulis / update string |
| `await storage.removeItem(key)` | Hapus satu kunci |
| `await storage.getMany(keys)` | Baca banyak kunci |
| `await storage.setMany(entries)` | Tulis banyak kunci |
| `await storage.removeMany(keys)` | Hapus banyak kunci |
| `await storage.getAllKeys()` | Daftar semua kunci |
| `await storage.clear()` | Hapus semua data di database ini |

Kunci storage harus berasal dari `@/lib/variables` (misalnya `TOKEN_KEY`), bukan magic string.

## Pola pemakaian

```ts
import {TOKEN_KEY} from '@/lib/variables/key';
import {storage} from '@/lib/storage/async-storage';

// Tulis
await storage.setItem(TOKEN_KEY, token);

// Baca (misalnya bootstrap navigator)
const token = await storage.getItem(TOKEN_KEY);

// Hapus (logout)
await storage.removeItem(TOKEN_KEY);
```

Bungkus pemanggilan dengan `try/catch` di jalur kritis (login, logout, bootstrap rute) agar kegagalan I/O tidak meninggalkan UI dalam state ambigu.

## Catatan migrasi dari MMKV

| MMKV (lama) | AsyncStorage v3 (baru) |
| --- | --- |
| `storage.getString(key)` | `await storage.getItem(key)` |
| `storage.set(key, value)` | `await storage.setItem(key, value)` |
| `storage.remove(key)` | `await storage.removeItem(key)` |
| Sinkron, bisa dipanggil di render | Async — hanya di handler / effect / fungsi async |
