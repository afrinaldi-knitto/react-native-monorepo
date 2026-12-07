---
name: how-to-use-android-camera
description: Explains how to install, configure, and correctly use @knittotextile/android-camera for barcode/QR scanning via the device camera and for photo capture. Use whenever a feature needs camera-based scanning (as opposed to hardware trigger scanning) or in-app photo capture. Covers required preconditions (New Architecture, Android-only), permission handling, and the guard pattern needed for continuous scan callbacks.
---

## 1. What this library is for — and what it is NOT for

`@knittotextile/android-camera` provides **camera-based** barcode/QR scanning and photo capture.
This project also has a separate scanning path: **physical hardware trigger scanning** via
`react-native-datawedge-intents`, documented in `how-to-handle-scanner-input`.

| Need                                                                                | Use                                                                 |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Handheld device has a physical scan trigger/button (Zebra/Honeywell)                | `useScan` + DataWedge broadcast — see `how-to-handle-scanner-input` |
| Device/screen needs to scan using the phone's **camera lens** (no physical trigger) | `<CameraScan />` from this library                                  |
| App needs to take a photo (not scan)                                                | `<Camera />` from this library                                      |

Do not mix the two scanning paths on the same screen unless the feature genuinely supports both
input methods — each has its own guard/state logic and combining them naively will double-fire
on devices that have both a physical trigger and are also using `<CameraScan />`.

## 2. Hard preconditions — verify before writing any code

These are **not optional dependencies**, they are environment preconditions. If any is false,
the library will fail at build or runtime, not just show a warning:

- [ ] React Native `>= 0.86.0` (project is on `0.86.0` — exact minimum, do not downgrade RN core).
- [ ] `android/gradle.properties` has `newArchEnabled=true`. **Check this file before assuming
      the library will work** — do not just add the npm dependency and move on.
- [ ] Target device/emulator is Android API 23+.
- [ ] **This library has no iOS implementation.** Any file that imports from
      `@knittotextile/android-camera` must be reached only through an Android-specific code path
      (see Section 5, Pitfall #1).
- [ ] `.npmrc` is configured for the GitHub Packages registry (`@knittotextile:registry=...` +
      auth token) — without this, `pnpm install` will fail to resolve the package, which can look
      like an unrelated install error to anyone not familiar with the setup.

## 3. Installation checklist

1. Add registry config to `.npmrc` (see Section 2).
2. `pnpm add @knittotextile/android-camera`.
3. Confirm `newArchEnabled=true` in `android/gradle.properties`.
4. Add `<uses-permission android:name="android.permission.CAMERA" />` to `AndroidManifest.xml`
   (only once — check it isn't already declared before adding a duplicate entry).
5. Implement runtime permission request yourself — prefer the project's existing
   `react-native-permissions` dependency for consistency with the rest of the app, rather than
   the raw `PermissionsAndroid` API shown in the README example, unless the screen is a
   quick/isolated example screen.

## 4. Two components — pick the right one

| Component        | Purpose                                                   | Continuous?                                 |
| ---------------- | --------------------------------------------------------- | ------------------------------------------- |
| `<CameraScan />` | Live preview + continuous barcode/QR detection            | Yes — fires repeatedly per `scanCooldownMs` |
| `<Camera />`     | Live preview + manual photo capture via ref (`takePhoto`) | No — single action on demand                |

### `<CameraScan />` minimal pattern

```tsx
import {
  CameraScan,
  ALL_COMMON_FORMATS,
  type BarcodeScanResult,
} from '@knittotextile/android-camera';

<CameraScan
  style={styles.camera}
  cameraPosition="back"
  barcodeFormats={ALL_COMMON_FORMATS}
  scanCooldownMs={1000}
  onBarcodeScanned={results => {
    if (results.length > 0) handleBarcode(results[0]);
  }}
  onError={error => {
    // error.stage tells you WHERE it failed: permission | lifecycle | bind | layout | stream | capture | timeout
    console.error(error.code, error.message, error.stage);
  }}
/>;
```

### `<Camera />` minimal pattern

```tsx
import {Camera, type CameraRef} from '@knittotextile/android-camera';

const cameraRef = useRef<CameraRef>(null);

const handleTakePhoto = async () => {
  try {
    const result = await cameraRef.current?.takePhoto({quality: 0.9});
    if (result?.path) setPhotoPath(result.path);
  } catch (error) {
    console.error(error);
  }
};

<Camera ref={cameraRef} style={styles.camera} aspectRatio="1:1" />;
```

## 5. Common pitfalls

1. **No `Platform.OS === 'android'` guard around the import/usage.** Since this library is
   Android-only, any screen using it must either live under an Android-specific route, or guard
   the JSX conditionally. Importing the module unconditionally at the top of a shared file that
   also renders on iOS is the single most likely way this breaks a cross-platform build.

2. **Treating `onBarcodeScanned` like a single-fire event.** It is continuous — it will keep
   firing every `scanCooldownMs` (default 1000ms) as long as a barcode is in frame, cooldown or
   not. **Apply the same guard pattern documented in `how-to-handle-scanner-input`**
   (`isLoading` / `isModalVisible` checks) before acting on a result — do not call a submit
   mutation directly inside `onBarcodeScanned` without that guard, for the same reasons documented
   there (duplicate submits, modal collisions).

3. **`freezeOnScan` does not navigate away or reset state for you.** It only freezes the native
   preview frame and stops analysis. If your `onBarcodeScanned` handler doesn't explicitly
   navigate away, close a modal, or unmount the component, the camera will sit frozen indefinitely
   with no further scans possible — this can look like "the scanner stopped working" to a user
   when it's actually working exactly as configured.

4. **Multiple barcodes in frame → only the largest bounding box is returned.** Do not assume
   `results[0]` in `onBarcodeScanned` is the "first" or "most recent" — it is the _largest visible_
   detected barcode. If a feature needs to scan a specific barcode among several in frame (e.g. a
   shelf with multiple labels), this library's default behavior may not fit — flag this to the
   feature owner rather than working around it silently.

5. **`aspectRatio` on `<Camera />` crops the actual output, not just the preview.** If a
   downstream flow (e.g. an OCR step, or an upload requiring specific dimensions) needs the full
   sensor frame, don't set `aspectRatio` casually — it changes what's actually captured in
   `takePhoto`, not just what's displayed.

6. **`mirrorFrontOutput` defaults to `true`.** For any use case where captured text/documents must
   read correctly (not mirrored) when using the front camera, this needs to be explicitly set to
   `false` — don't rely on the default when the front camera is in play.

## 6. Error handling reference

`onError` receives `{ code, message, stage }`. Always branch on `stage` for meaningful recovery
(e.g. `permission` → prompt the user to grant camera access again; `bind`/`stream` → likely camera
already in use by another app or component, show a retry action) rather than showing a generic
error toast for every case.

## 7. Supported barcode formats

`QR_CODE`, `EAN_13`, `EAN_8`, `UPC_A`, `UPC_E`, `CODE_128`, `CODE_39`, `CODE_93`, `ITF`, `CODABAR`,
`DATA_MATRIX`, `PDF_417`, `AZTEC`. Use `ALL_COMMON_FORMATS` to enable all of them at once; restrict
to a specific subset only when the feature domain is known (e.g. retail-only → `EAN_13`/`EAN_8`/`UPC_A`)
to reduce false-positive detections in cluttered scenes.

## 8. Related skills

- `how-to-handle-scanner-input` — the guard pattern (`isLoading` / `isModalVisible`) that must be
  applied to `onBarcodeScanned` results, identical in principle to the DataWedge hardware-trigger
  flow.
