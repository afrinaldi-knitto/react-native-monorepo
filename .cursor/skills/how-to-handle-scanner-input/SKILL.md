---
name: how-to-handle-scanner-input
description: Explains how hardware barcode/QR scanner input (DataWedge) is captured and consumed in this project, and the mandatory guard pattern to prevent scan events from firing while loading or a modal is open. Use whenever building or reviewing a screen/hook that listens to scanner input.
---

## 1. Why this exists

This app runs on handheld scanner devices (Zebra/Honeywell via `react-native-datawedge-intents`).
Scan events arrive as **native broadcast events**, completely independent of the UI state. If a screen
does not explicitly guard against it, a physical trigger pull can:

- Submit the same barcode twice while a request is already in flight.
- Open a second modal on top of an existing one.
- Fire while a validation/warning modal is on screen, silently dismissing it or corrupting state.

**Rule: scanning is never "paused" at the hardware/OS level. It must always be gated in JS,
based on UI state (`isLoading`, `isModalVisible`, any other blocking modal flag).**

## 2. Two-layer architecture

| Layer | File pattern | Responsibility |
|---|---|---|
| **Capture layer** | `src/lib/hooks/use-scan.ts` | Subscribe to the native event, debounce, expose raw `scanResult` + `scanTrigger`. Knows nothing about business logic. |
| **Consumer layer** | `src/screens/[feature]/hooks/use-[feature]-init.ts` | Owns `isLoading` / `isModalVisible` state, decides **whether** to act on a scan, and calls the actual mutation/navigation. |

Never merge these two layers. Keep the capture hook (`useScan`) generic and reusable across
every screen that needs scanning; put all gating logic in the consumer hook.

## 3. Capture layer — `useScan` reference pattern

```ts
import { useFocusEffect } from '@react-navigation/native';
import { useState, useRef, useCallback } from 'react';
import { DeviceEventEmitter } from 'react-native';

export const useScan = () => {
  const [scanResult, setScanResult] = useState('');
  const [scanTrigger, setScanTrigger] = useState(0);
  const scanCountRef = useRef(0);
  const debounceTimeoutRef = useRef<number | null>(null);

  const debouncedIncrementCounter = () => {
    if (debounceTimeoutRef.current) clearTimeout(debounceTimeoutRef.current);
    debounceTimeoutRef.current = setTimeout(() => {
      scanCountRef.current += 1;
      setScanTrigger(scanCountRef.current);
    }, 100);
  };

  useFocusEffect(
    useCallback(() => {
      const zebraListener = DeviceEventEmitter.addListener(
        'datawedge_broadcast_intent',
        (zebraCallback: any) => {
          const code = zebraCallback['com.symbol.datawedge.data_string']?.trim() || '';
          setScanResult(code);
          debouncedIncrementCounter();
        },
      );

      return () => {
        if (debounceTimeoutRef.current) clearTimeout(debounceTimeoutRef.current);
        setScanResult('');
        setScanTrigger(0);
        scanCountRef.current = 0;
        zebraListener.remove();
      };
    }, []),
  );

  return { scanResult, scanTrigger };
};
```

**Non-negotiable rules for this layer:**

1. Always use `useFocusEffect` (not plain `useEffect`) so the native listener is only active
   while the screen is actually focused — prevents a background screen from stealing scans.
2. Always `.remove()` the listener and clear the debounce timeout in the cleanup function.
3. Always debounce (~100ms). Handheld scanners can fire the same code multiple times per trigger pull.
4. `scanTrigger` (a monotonically increasing counter), not `scanResult` itself, is what
   consumer `useEffect`s should depend on — this guarantees the effect re-fires even if the
   *same* barcode is scanned twice in a row (identical string would not change reference/value
   and would not re-trigger a `scanResult`-only dependency).

## 4. Consumer layer — the mandatory guard pattern

```ts
useEffect(() => {
  if (!scanResult || isLoading || isModalVisible || isSimpleModalVisible) {
    return; // <-- guard: scanning is effectively "disabled" whenever any of these is true
  }

  handleScanSubmit(scanResult);
}, [scanTrigger]);
```

**Checklist — every screen that consumes `useScan` must:**

- [ ] Guard on **every** blocking UI state relevant to that screen: `isLoading` for in-flight
      requests, `isModalVisible` for local modals, plus any shared modal hook state
      (e.g. `useModal`'s `isVisible`) used for error/warning dialogs.
- [ ] Set `isLoading` to `true` **before** the request starts and back to `false` in a `finally`
      block — if you forget the `finally`, a failed request permanently disables scanning.
- [ ] Depend the effect on `scanTrigger`, **not** `scanResult` or the guard flags. The guard
      flags are read inside the effect body (closure), not listed as dependencies — this is
      intentional, not a bug (see Pitfall #2 below).
- [ ] On both success and manual-submit paths, close any local modal (`setIsModalVisible(false)`)
      before navigating away, so a scan arriving mid-transition doesn't re-open it.
- [ ] Trigger haptic feedback (`doVibration()`) and show a warning modal on error — this doubles
      as user-facing confirmation that a scan was *rejected*, not silently dropped.

## 5. Full consumer reference (`use-scan-mesin-init.ts` pattern)

```ts
export const useScanMesinInit = () => {
  const dispatch = useAppDispatch();
  const { reset } = useNavigation<MainNavigation>();
  const [postScanMesin] = usePostScanMesinMutation();
  const { scanResult, scanTrigger } = useScan();
  const { isVisible: isSimpleModalVisible, showModal } = useModal();

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleScanSubmit = async (barcode: string) => {
    setIsLoading(true);
    try {
      const response = await postScanMesin({ method: 'SCAN', data: { barcode } }).unwrap();
      setIsModalVisible(false);
      dispatch(setDetailMesin(response.result));
      navigateToMainMenu();
    } catch (error) {
      showModal({ title: 'Peringatan!', message: getErrorMessage(error) });
      doVibration();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!scanResult || isLoading || isModalVisible || isSimpleModalVisible) return;
    handleScanSubmit(scanResult);
  }, [scanTrigger]);

  return {
    state: { isModalVisible, isLoading },
    func: { openManualInput, closeManualInput, handleManualSubmit },
  };
};
```

## 6. Common pitfalls (read before touching any `use-scan-*` hook)

1. **Do not add `scanResult`, `isLoading`, `isModalVisible`, etc. to the effect's dependency
   array.** They are intentionally left out. Adding them will cause the effect to re-run every
   time loading toggles, potentially re-submitting the last scan. Only `[scanTrigger]` should be
   there — silence the linter with `// eslint-disable-next-line react-hooks/exhaustive-deps` if
   required, don't "fix" it by adding the deps.
2. **`scanResult` is not cleared after a successful submit.** This is a known characteristic of
   the current pattern, not a feature to copy blindly: if you reuse `useScan` in a flow that
   doesn't fully unmount between actions, stale `scanResult` can combine with a new `scanTrigger`
   increment in unexpected ways. If your feature scans repeatedly on the same mounted screen
   (e.g. a scan-a-list-of-items flow), explicitly reset state after handling
   (e.g. expose a `resetScan()` from `useScan`, or track a local "last handled" ref) rather than
   relying on unmount cleanup.
3. **Never call `postScanMesin`/equivalent mutations directly from the native event callback.**
   Always route through the `scanTrigger`-driven `useEffect` in the consumer hook, so the guard
   conditions are respected.
4. **When adding a new blocking overlay** (e.g. a bottom sheet, a second modal, a toast that
   should block input), add its visibility flag to the guard condition immediately — it is easy
   to introduce a new modal and forget to wire it into the scan guard, since nothing will error;
   the bug only manifests as an intermittent double-action in the field.
5. **Do not use `useEffect` for the native listener subscription** — use `useFocusEffect` as
   shown, or a background screen keeps consuming scanner events meant for the focused screen.

## 7. When to reach for this skill

- Any screen or hook that imports `useScan` or subscribes to `datawedge_broadcast_intent`.
- Any feature involving `react-native-datawedge-intents` or `@knittotextile/android-camera`.
- Code review of a new scan-driven flow — check the checklist in Section 4 line by line.
