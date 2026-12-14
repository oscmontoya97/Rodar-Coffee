---
name: frontend-dev
description: Run common frontend dev operations for the Rodar Coffee landing page: dev server, build, typecheck, and pre-deploy verification. Invoke with /frontend-dev [action] where action is one of: dev, build, typecheck, check-all, deploy-prep.
---

# Frontend Dev Skill

Runs and reports on the standard dev lifecycle commands for the Rodar Coffee landing page.

## Usage

```
/frontend-dev [action]
```

| Action        | What it does                                          |
|---------------|-------------------------------------------------------|
| `dev`         | Start the dev server                                  |
| `build`       | Build the landing page only                           |
| `typecheck`   | Run TypeScript typecheck from monorepo root           |
| `check-all`   | Run typecheck + build (full pre-deploy validation)    |
| `deploy-prep` | Build + confirm dist output exists for wrangler       |

## Instructions

When this skill is invoked, read the action argument and execute the corresponding step below. If no action is given, run `check-all`.

### dev
```bash
pnpm --filter @workspace/rodar-coffee run dev
```
Report the local URL once the server is ready. Run in background — do not block.

### build
```bash
pnpm --filter @workspace/rodar-coffee run build
```
Report success or any build errors. Show the output file size summary if available.

### typecheck
```bash
pnpm run typecheck
```
Run from the monorepo root. Report all TypeScript errors grouped by file. If clean, confirm "No type errors found."

### check-all
Run `typecheck` first. If it passes, run `build`. Report the combined result. Stop at the first failure and show the full error output — do not proceed to the next step.

### deploy-prep
1. Run `build`
2. Verify `artifacts/rodar-coffee/dist/public/index.html` exists
3. Report the contents of `artifacts/rodar-coffee/dist/public/` (file list + sizes)
4. Print the exact wrangler deploy command:
   ```
   wrangler deploy --assets=./artifacts/rodar-coffee/dist/public
   ```
5. Do NOT run the wrangler command — only print it for the user to confirm.

## Error Handling

- If a command fails, show the full stderr output — do not summarize or hide errors.
- For TypeScript errors, show the file path, line number, and error message exactly as reported.
- For build errors, show the Vite/Rollup error block verbatim.
- Never mark a step as successful if the exit code was non-zero.
