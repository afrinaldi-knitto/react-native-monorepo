---
name: browse-components
description: Overview of all components in this project. Use this to see what UI components are available when building screens or features.
---

Reusable React Native building blocks for this project. They are grouped into **layout** (navigation chrome and screen structure) and **ui** (design-system primitives, inputs, feedback, and icons). Each folder typically contains the implementation, types, and a focused `README.md` with props and examples.

## Layout components

These integrate with **React Navigation** (`tabBar`, `drawerContent`, header slots, or `MaterialTopTabNavigator`’s `tabBar`).

| Component       | What it does                                                                          | Documentation                                                  |
| :-------------- | :------------------------------------------------------------------------------------ | :------------------------------------------------------------- |
| **Bottom Bar**  | Custom bottom tab bar with icon/label modes, wired to `BottomTabBarProps`.            | [README](../../../src/components/layout/bottom-bar/README.md)  |
| **Drawer**      | Side drawer content: grouped menu, icons, nested items, navigation targets.           | [README](../../../src/components/layout/drawer/README.md)      |
| **Top App Bar** | Screen header with title, back/menu leading actions, trailing menu or custom actions. | [README](../../../src/components/layout/top-app-bar/README.md) |
| **Top Tabs**    | Custom material-style top tab bar (icon/text modes) for top tab navigators.           | [README](../../../src/components/layout/top-tabs/README.md)    |

## UI components

| Component         | What it does                                                                            | Documentation                                                |
| :---------------- | :-------------------------------------------------------------------------------------- | :----------------------------------------------------------- |
| **Badge**         | Small count or status indicator on icons, tabs, or list rows.                           | [README](../../../src/components/ui/badge/README.md)         |
| **Bottom Sheet**  | Bottom-anchored sheet for extra actions, filters, or secondary content.                 | [README](../../../src/components/ui/bottom-sheet/README.md)  |
| **Button**        | Primary pressable control with variants, sizes, icons, and loading state.               | [README](../../../src/components/ui/button/README.md)        |
| **Card**          | Bordered surface grouping related content and actions.                                  | [README](../../../src/components/ui/card/README.md)          |
| **Checkbox**      | Boolean multi-select control with label and disabled styling.                           | [README](../../../src/components/ui/checkbox/README.md)      |
| **Collapse View** | Expand/collapse region for long text or optional sections.                              | [README](../../../src/components/ui/collapse-view/README.md) |
| **DatePicker**    | Date, range, month/year, and time picking flows (calendar-style UI).                    | [README](../../../src/components/ui/datepicker/README.md)    |
| **Divider**       | Visual separator between sections or list items.                                        | [README](../../../src/components/ui/divider/README.md)       |
| **Dropdown**      | Anchored menu of selectable options (single choice from a list).                        | [README](../../../src/components/ui/dropdown/README.md)      |
| **Icon**          | Individual SVG-style icons (search, close, chevron, etc.) for bars, buttons, and lists. | No README; import files under `./ui/icon/`.                  |
| **KNUI**          | Underlined label that opens in-app documentation URLs from env config.                  | [README](../../../src/components/ui/knui/README.md)          |
| **Loading**       | Full-screen translucent overlay with a centered `ActivityIndicator`.                    | No README; see `ui/loading/loading.tsx`.                     |
| **Marquee Text**  | Horizontally scrolling text for long one-line labels.                                   | [README](../../../src/components/ui/marquee-text/README.md)  |
| **Modal**         | Centered dialog shell with backdrop, used by other overlays and `Loading`.              | [README](../../../src/components/ui/modal/README.md)         |
| **Radio**         | Single-choice control within a group.                                                   | [README](../../../src/components/ui/radio/README.md)         |
| **Select**        | Select field(s), including checkbox-style multi-select variants.                        | [README](../../../src/components/ui/select/README.md)        |
| **Spacer**        | Fixed vertical or horizontal gap for consistent layout rhythm.                          | [README](../../../src/components/ui/spacer/README.md)        |
| **Swipe Actions** | Row gesture revealing left/right action areas (e.g. edit/delete).                       | [README](../../../src/components/ui/swipe-actions/README.md) |
| **Switch**        | On/off toggle with optional label and sizes.                                            | [README](../../../src/components/ui/switch/README.md)        |
| **Table**         | Scrollable grid of headers and cells with optional sort and callbacks.                  | [README](../../../src/components/ui/table/README.md)         |
| **Text Input**    | Styled text field with variants, icons, and clear button.                               | [README](../../../src/components/ui/text-input/README.md)    |
| **Toast**         | Brief transient messages (hook-driven) for success, info, warning, error.               | [README](../../../src/components/ui/toast/README.md)         |
| **Typography**    | Design-system text styles (`h1`–`hint`) wrapping React Native `Text`.                   | [README](../../../src/components/ui/typography/README.md)    |

## When to use

### Layout vs UI

- Use **layout** components when you are shaping **navigation and global screen chrome** (tabs, drawer, top header, top-level tabs). They expect navigation props from React Navigation.
- Use **ui** components for **everything inside a screen**: copy, forms, lists, overlays, and local interactions. Prefer **Typography** over raw `Text` for consistent type scale.

### Application chrome

- **Top App Bar** — Every primary screen that needs a title and standard actions (back, open drawer, overflow menu).
- **Drawer** — Apps with many sections or deep menus; pair with `leadingMode="menu"` on the app bar.
- **Bottom Bar** — Main destinations (home, profile, etc.) when using a bottom tab navigator.
- **Top Tabs** — Switching related views on the same level (e.g. “Chat” / “Contacts”) under one stack screen.

### Content and hierarchy

- **Typography** — All user-visible text that should follow the design system.
- **Card** — Grouping a title, body, and actions; alternatives to flat lists of loose rows.
- **Divider** — Separating sections without adding heavy containers.
- **Spacer** — Avoid magic numbers in `margin`/`padding` when a fixed step is enough.

### Forms and choices

- **Text Input** — Free-form strings (search, names, passwords with `secureTextEntry` via `TextInput` props).
- **Checkbox** / **Radio** — Explicit multi-select vs single-select among a small set.
- **Switch** — Binary settings where the metaphor is “on/off”, not “pick one of many”.
- **Select** / **Dropdown** — Choosing from a longer or dynamic list without a full-screen picker.
- **DatePicker** — Any date/time or range requirement beyond a simple text field.

### Feedback and overlays

- **Toast** — Short, non-blocking status after an action (saved, error, offline).
- **Modal** — Focused confirmation, forms, or content that must dismiss before continuing.
- **Bottom Sheet** — Contextual actions or extra fields without leaving the current context.
- **Loading** — Blocking wait during submit or fetch when no inline spinner exists yet.

### Data-rich or list UIs

- **Table** — Dense tabular data with headers, optional sort, and cell press handling.
- **Swipe Actions** — List rows where common actions should stay one gesture away.
- **Badge** — Unread counts or small state markers on tabs, icons, or avatars.
- **Marquee Text** — Space-constrained one-line titles that must stay readable.

### Supporting pieces

- **Button** — Primary/secondary actions; combine with **Icon** for icon-only toolbars.
- **Icon** — Reuse shared icons instead of inlining new vector paths per screen.
- **Collapse View** — FAQs, legal text, or advanced options most users skip.
- **KNUI** — Linking help topics to your hosted docs base URL (internal or partner apps).
