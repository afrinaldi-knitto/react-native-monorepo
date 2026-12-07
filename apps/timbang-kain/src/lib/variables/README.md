# Pengelolaan Nilai Variables/Konstan

Direktori `variables` digunakan untuk menyimpan nilai-nilai konstan yang digunakan di seluruh aplikasi. Tujuannya adalah untuk menghindari penggunaan _magic strings_ atau nilai yang ditulis berulang kali secara manual di berbagai file. Dengan memusatkan nilai-nilai ini, dapat meningkatkan keterbacaan, konsistensi, dan kemudahan dalam pemeliharaan kode.

## Kapan Menggunakan Nilai Variables/Konstan?

Gunakan file di dalam direktori ini untuk menyimpan nilai-nilai yang bersifat statis dan tidak akan berubah selama _runtime_, seperti:

- **Kunci Penyimpanan (Storage Keys)**: Kunci yang digunakan untuk AsyncStorage (`@/lib/storage/async-storage`) atau _storage_ lainnya.
- **Label Statis**: Teks yang sering muncul di UI dan tidak memerlukan internasionalisasi (i18n), seperti label tombol atau judul.
- **Nama Event**: Nama _event_ kustom untuk analitik atau komunikasi antar komponen.

## Contoh Kasus: `TOKEN_KEY`

Sebelumnya, kunci untuk menyimpan token di AsyncStorage mungkin ditulis langsung di beberapa tempat:

- `await storage.setItem('token_key', ...)` di layar Login.
- `await storage.getItem('token_key')` di `RootNavigator`.
- `await storage.removeItem('token_key')` di fungsi Logout.

Jika suatu saat kunci ini perlu diubah, kita harus mencarinya di seluruh proyek. Ini berisiko dan tidak efisien.

**Dengan menggunakan konstanta:**

1.  **Definisi Terpusat:**

    ```typescript
    // src/lib/variables/key.ts
    export const TOKEN_KEY = 'token_key';
    ```

2.  **Penggunaan yang Konsisten:**

    ```typescript
    // use-login.ts
    import {TOKEN_KEY} from '@/lib/variables/key';
    import {storage} from '@/lib/storage/async-storage';

    await storage.setItem(TOKEN_KEY, 'my-secret-token');

    // root-navigation.tsx
    import {TOKEN_KEY} from '@/lib/variables/key';
    import {storage} from '@/lib/storage/async-storage';

    const token = await storage.getItem(TOKEN_KEY);

    // drawer-navigation.tsx (logout)
    import {TOKEN_KEY} from '@/lib/variables/key';
    import {storage} from '@/lib/storage/async-storage';

    await storage.removeItem(TOKEN_KEY);
    ```

Semua method storage (`getItem` / `setItem` / `removeItem`) bersifat **async** dan mengembalikan `Promise` — selalu gunakan `await` (atau `.then`) di dalam fungsi `async`.

Sekarang, jika kunci perlu diubah, kita hanya perlu mengubahnya di satu tempat, yaitu di `src/lib/variables/key.ts`, dan semua bagian aplikasi akan otomatis menggunakan nilai yang baru.
