# Subagent routing

Custom subagents: `planner`, `verifier`, `security-reviewer`. Sources live in `agents-src/` and are generated to `.cursor/agents/` and `.agents/agents/` (`pnpm run sync:agents`). They exist to raise confidence in code changes. Decide per task whether each one is relevant; do not delegate by default.

## When to delegate

| Subagent | Delegate when | Skip when |
|---|---|---|
| `planner` (before coding) | new screen/feature/endpoint; change touches 3+ files; new dependency; native change (`android/`, `ios/`); navigation or Redux state-shape change; cross-module refactor; the request is ambiguous | typo/copy/style tweak; one-function fix with a clear cause; docs only |
| `verifier` (after coding) | any change to `src/**`, tests, TS/ESLint/Jest config, or `package.json` | docs/comments-only change |
| `security-reviewer` (after coding) | change touches auth/token/session, storage, networking or the RTK base query, logging/Crashlytics/analytics, deep links/WebView/permissions, `android/` or `ios/` config, env/config, or `package.json`/`pnpm-lock.yaml` | none of the above |

## Flow

1. Before the first code change, state the decision in one line: the `Subagent` line of the `agent-workflow.mdc` checklist where that rule is loaded (Cursor), otherwise a standalone line:
   `Subagent : planner ✓|✗ · verifier ✓|✗ · security-reviewer ✓|✗ (alasan singkat)`
2. `planner` -> implement the plan -> `verifier` and `security-reviewer` (in parallel when both apply).
3. Fix loop: if `verifier` returns FAIL, or `security-reviewer` reports Critical/High, fix and re-run only that subagent. Max **2** fix rounds, then stop and report what remains, with evidence. Report Medium/Low findings without auto-fixing.
4. Never fix by weakening checks: no deleting/skipping tests, no `eslint-disable`, `@ts-ignore`/`@ts-expect-error`, and no looser `tsconfig`/ESLint config. Do not add, remove, or upgrade dependencies as part of a fix without asking the user; report the suggested command instead.

## Delegation mechanics

- Cursor: delegate with the Task tool to the subagent by name. Antigravity: `invoke_subagent` with that name.
- If delegation is unavailable or fails, run the same checks inline and say explicitly that no subagent ran. Never claim a subagent ran or passed without its report.
- Give each subagent a short brief: goal, changed/planned files, constraints. Do not paste whole files or logs.
- Relay only the verdict and findings from a report; do not restate it at length.
- Keep to these three subagents. Add another only for a distinct, recurring job.
