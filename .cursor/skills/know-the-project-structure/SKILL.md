---
name: know-the-project-structure
description: Explains the folder structure of this project. Use when want to know the structure of this project.
---

High-level layout of this React Native application. Paths are relative to the repository root unless noted.

```
/
├── android/                 # Native Android project (Gradle, manifests, resources)
├── ios/                     # Native iOS project (Xcode, pods, assets)
├── src/                     # Main application source
│   ├── App.tsx              # App entry: providers, error boundary, root content
│   ├── assets/              # Static assets (SVG icons, images, fonts, barrel `index.js`)
│   ├── components/          # Reusable React components
│   │   ├── layout/          # Shell layout (bottom bar, drawer, top app bar, top tabs)
│   │   └── ui/              # UI kit primitives; each component lives in its own folder
│   │       └── [component]/ # Typical files: `index.tsx`, `[component].tsx`, optional `types.d.ts`, `styles.ts`, `README.md`
│   ├── lib/                 # Shared hooks, constants, and utilities
│   │   ├── hooks/           # Global hooks (e.g. app-wide and feature helpers)
│   │   ├── variables/       # Keys, labels, and other shared constants
│   │   └── utils/           # Helpers (navigation, dates, toasts, layout helpers, etc.)
│   ├── navigations/         # React Navigation setup
│   │   ├── bottom-navigation.tsx
│   │   ├── drawer-navigation.tsx
│   │   ├── main-navigation.tsx      # Primary stack
│   │   ├── root-navigation.tsx      # Root flow (e.g. auth vs app)
│   │   ├── top-tabs-navigation.tsx  # Material top tabs example wiring
│   │   └── README.md
│   ├── redux/               # Redux Toolkit store and slices
│   │   ├── api/             # RTK Query API definitions
│   │   ├── slice/           # Redux slices
│   │   └── store.ts         # Store configuration
│   ├── screens/             # Feature-oriented screens
│   │   └── [feature]/       # Each feature folder: `index.tsx`, `styles.ts`, optional `components/`, `hooks/`
│   ├── styles/              # Global styling (e.g. shared color tokens)
│   └── types/               # Shared TypeScript declarations (`*.d.ts`)
├── package.json             # Dependencies and npm/yarn scripts
└── tsconfig.json            # TypeScript compiler options (includes path aliases such as `@/`)
```

## `src/` in more detail

| Area                  | Role                                                                                                        |
| --------------------- | ----------------------------------------------------------------------------------------------------------- |
| **assets**            | Icons, images, fonts, and any static media consumed by the UI.                                              |
| **components/layout** | Structural navigation chrome: bottom bar, drawer, top app bar, top tabs.                                    |
| **components/ui**     | Design-system style building blocks (inputs, lists, overlays, etc.), one folder per component.              |
| **lib**               | Cross-cutting logic that is not tied to a single screen (hooks, env-style keys/labels, pure utilities).     |
| **navigations**       | Composes navigators and links them to screen components.                                                    |
| **redux**             | Centralized client state: slices for UI concerns and RTK Query modules for server state.                    |
| **screens**           | Route-level views grouped by product area or example; co-locate feature-only UI and hooks here when needed. |
| **styles**            | App-wide style values reused across screens and components.                                                 |
| **types**             | Ambient or shared TS types used across modules.                                                             |

Native folders **android/** and **ios/** hold platform-specific configuration and generated or hand-maintained native code; day-to-day feature work usually stays under **src/**.
