---
name: how-to-create-screen
description: This document describes how screens are organized in this project: where folders live, which files are required, and how to place nested routes. Use when creating screens or pages or features.
---

## 1. Where do screens live?

### Main features → directly under `src/screens/`

Each main feature gets **its own folder** under `src/screens/`, for example:

- `login/` — authentication screen
- `list-favorites/` — favorites list screen
- `examples/` — grouped demo / showcase screens for UI & navigation

**Why is there an `examples/` folder?**  
It contains many related screens (e.g. drawer flows with sample bottom bar, top tabs, UI components). To keep the tree tidy and easy to browse, they are **grouped under** `examples/` instead of dozens of sibling folders at the `screens/` root.

### Child pages / sub-routes → inside the parent feature folder

If a page **only makes sense as part of another feature** (e.g. list → detail navigation), put that screen’s folder **inside** the parent feature.

**Example:** from `list-favorites` you might navigate to `detail-favorites`. The expected layout:

```text
src/screens/list-favorites/
├─ index.tsx              # favorites list
├─ styles.ts
├─ hooks/
│  └─ use-list-favorites.ts
└─ detail-favorites/      # sub-screen; same pattern as a top-level screen
   ├─ index.tsx
   ├─ styles.ts
   └─ hooks/
      └─ use-detail-favorites.ts
```

You can nest further (sub-sub pages) by **repeating the same folder pattern**.

## 2. Contents per screen folder (required & optional)

| Part          | Required? | Notes                                                                                                                                                            |
| ------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.tsx`   | **Yes**   | Screen entry component; keep it thin: UI composition + hook calls.                                                                                               |
| `styles.ts`   | **Yes**   | `StyleSheet` / styles scoped to this screen.                                                                                                                     |
| `hooks/`      | **Yes**   | Feature hooks: **state, effects, handlers, data fetching, etc. stay out of a bloated `index.tsx`**. Multiple hooks per feature are fine (e.g. split by concern). |
| `components/` | Optional  | Components **only used by this feature/screen**; if reusable across features, move them to `src/components/`.                                                    |

**TypeScript types:** put type/interface definitions for the feature in `src/types/` using `[feature-name].d.ts` (not inside the screen folder), per project convention.

**Tests:** you may colocate tests next to hooks, e.g. `hooks/use-login.test.ts`.

## 3. Naming: kebab-case

Use **kebab-case** for **folders and files** under screens and hooks, for example:

- `list-favorites/`, `detail-favorites/`
- `use-list-favorites.ts`, `use-detail-favorites.ts`

**React component names** inside files remain PascalCase (e.g. `LoginScreen` in `login/index.tsx`).

## 4. Full example structure (feature + sub-screen + local components)

```text
src/screens/
├─ login/
│  ├─ index.tsx                 # login screen UI
│  ├─ styles.ts                 # login screen styles
│  └─ hooks/
│     ├─ use-login.ts           # form logic, submit, loading, etc.
│     └─ use-login.test.ts      # (optional) hook unit tests
│
├─ list-favorites/
│  ├─ index.tsx
│  ├─ styles.ts
│  ├─ hooks/
│  │  └─ use-list-favorites.ts
│  ├─ components/               # optional: only used by list-favorites
│  │  ├─ favorite-row.tsx
│  │  └─ favorite-row-styles.ts # or a single styles.ts as needed
│  └─ detail-favorites/         # sub-screen (same pattern as parent)
│     ├─ index.tsx
│     ├─ styles.ts
│     └─ hooks/
│        └─ use-detail-favorites.ts
│
└─ examples/                    # related feature group (showcase / drawer)
   ├─ bottom-bar/
   │  ├─ home/
   │  │  ├─ index.tsx
   │  │  └─ styles.ts
   │  ├─ favorites/
   │  └─ scan/
   ├─ top-tabs/
   │  ├─ chat/
   │  ├─ contacts/
   │  └─ history/
   └─ button/
      ├─ index.tsx
      └─ styles.ts
```

### What each level means

- **`src/screens/`** — root for all feature routes/screens.
- **`[feature-name]/`** — one feature or one group of closely related screens.
- **`index.tsx`** — component registered with the navigator.
- **`styles.ts`** — keeps styles out of `index.tsx` so it stays focused on structure and presentation wiring.
- **`hooks/`** — feature logic hub; easier to test and to reuse lightly across files in the same folder.
- **`components/`** — feature-scoped UI pieces (e.g. list row, section header) that should not be published app-wide.
- **Nested folders** (`detail-favorites/` inside `list-favorites/`, or `examples/bottom-bar/home/`) — child screens or navigation groups; **each follows the same pattern** (`index.tsx`, `styles.ts`, `hooks/`, optional `components/`).

## 5. Quick checklist

1. **Main feature** → new folder at `src/screens/[feature-name]/`.
2. **Child screen** → folder inside the parent feature, identical structure.
3. **Required per screen:** `index.tsx`, `styles.ts`, `hooks/` containing logic.
4. **Optional:** `components/` for UI scoped to that feature only.
5. **File & folder names:** kebab-case.
6. When the screen is ready, register it in the right navigator (main / drawer / bottom tabs / top tabs) and prefer components from `src/components/`.

## 6. Registering a new screen and navigating to it

After the folder exists (`index.tsx`, `styles.ts`, `hooks/`, etc.), wire the screen into **one** navigator that matches where it should live in the tree. See `src/navigations/README.md` for the full hierarchy.

### Where to register

| Goal | File | What to edit |
| ---- | ---- | ------------ |
| Full-screen route outside the drawer (e.g. next to favorites) | `src/navigations/main-navigation.tsx` | Add an entry to `mainScreens`. |
| Item in the drawer + reachable from the drawer menu | `src/navigations/drawer-navigation.tsx` | Add to `drawerScreens` **and** add a row in `menuData` with `target` equal to the screen `name`. |
| New bottom tab | `src/navigations/bottom-navigation.tsx` | Add to `bottomTabScreens` with `tabBarLabel` / `tabBarIcon`. |
| New top tab (under Top Tabs example) | `src/navigations/top-tabs-navigation.tsx` | Add to `topTabScreens`. If it should also appear from the drawer, register a stack wrapper in `drawer-navigation.tsx` and link it in `menuData` if needed. |
| New root-level route (e.g. next to Login) | `src/navigations/root-navigation.tsx` | Add to `rootScreens`. |

Use `satisfies ScreenConfig[]` and `as const` on `name` like existing entries. Optional `params` and `knui` follow the same pattern as nearby screens.

### Example: register on the main stack

```tsx
// src/navigations/main-navigation.tsx
import NewScreen from '@/screens/my-feature';

const mainScreens = [
  // ...
  {
    name: 'MyFeature' as const,
    component: NewScreen,
    options: {title: 'My Feature'},
    params: {id: ''},
    knui: '',
  },
] satisfies ScreenConfig[];
```

`MainStackParamList` updates automatically via `ParamListFromConfig`.

### Example: register in the drawer

```tsx
// src/navigations/drawer-navigation.tsx
import NewScreen from '@/screens/examples/my-demo';

const drawerScreens = [
  // ...
  {name: 'MyDemoStack' as const, component: NewScreen},
] satisfies ScreenConfig[];

const menuData: DrawerMenu[] = [
  {
    module: 'Components',
    menu: [
      // ...
      {title: 'My Demo', target: 'MyDemoStack'},
    ],
  },
];
```

The drawer uses `replace` from the drawer panel; `target` must match the route `name`.

### Navigating with typed `useNavigation`

Each navigator file exports navigation/param types (e.g. `MainNavigation`, `DrawerNavigation`, `BottomTabParamList`). Import the type for the **nearest** navigator that owns the action you need, then call `navigate` or `replace`.

**Open a main-stack screen from inside the drawer / bottom tabs** (sibling of `Drawer` on `MainNavigator`):

```tsx
import {useNavigation} from '@react-navigation/native';
import type {MainNavigation} from '@/navigations/main-navigation';

const navigation = useNavigation<MainNavigation>();
navigation.navigate('ListFavorites', {id: 'FAV-12345'});
```

**Switch drawer content to another registered drawer route** (from a screen that lives under the drawer stack):

```tsx
import {useNavigation} from '@react-navigation/native';
import type {DrawerNavigation} from '@/navigations/drawer-navigation';

const navigation = useNavigation<DrawerNavigation>();
navigation.replace('ButtonStack');
```

Use **`navigate`** when you want stack history (typical for pushing onto the main stack). Use **`replace`** when swapping the active drawer destination without growing the drawer stack (matches how the drawer menu is implemented).

For nested params (e.g. bottom tab → screen inside that tab’s stack), use the composite navigator types from React Navigation if you need stricter typing across levels; otherwise type against the navigator that directly exposes the route you call.
