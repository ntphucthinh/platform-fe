---
name: project-api-hooks
description: Implement or change API flows in any current or future module of this React and Refine project. Use for data fetching, mutations, session behavior, uploads, and domain hooks; not for presentation-only edits.
---

# Project API and hooks

Read `AGENTS.md` and `docs/coding-conventions.md` before changing an API flow. Follow `AGENTS.md` where older examples differ. This skill supplements those rules and applies to all current and future modules. New modules must follow the shared hook architecture from the start. When modifying existing API or data-fetching flows, align the affected code with the established architecture only to the extent necessary for the requested change. Do not refactor unrelated code.

1. Trace the current request from page or component through existing Refine hooks, custom hooks, provider, and types. Reuse a working path before adding another.
2. Evaluate Refine's built-in data or auth hooks first. Add a custom hook only for behavior Refine does not cover or for meaningful reusable logic. Keep feature-specific hooks and API-related orchestration in `src/hooks/<feature>/`. Place reusable hooks shared across modules in `src/hooks/common/`. Keep pure utility functions outside hooks when appropriate, following existing project conventions. Do not add a wrapper that only forwards a Refine hook.
3. Keep API-related orchestration and domain-specific transformations in hooks. Preserve provider-level request handling in the appropriate Refine provider. Reuse loading and error states provided by Refine instead of duplicating them in local state. Pages and components consume hooks and orchestrate user interactions without making direct HTTP requests or service calls.
4. For auth changes, preserve the `authProvider` integration and token, CSRF, refresh, expiry, and persistence behavior in `src/utils/auth.ts`. Check public `/login` and protected admin navigation after changes.
5. For geo changes, expose country, state, coordinate, and location lookups through the existing common hooks. These domain rules supplement the shared architecture; they do not limit its scope.

## API and mutation rules

- Preserve existing API contracts, request parameters, response structures, and error formats.
- Do not implement or use a services layer for any module's API communication.
- Use camelCase hook filenames, lower-case feature folders, `@/` internal imports, and `import type` for type-only imports. Preserve strict TypeScript checks; do not use `any` or `as any`.
- Reuse Refine query and mutation mechanisms.
- Follow existing cache invalidation patterns after successful create, update, or delete operations.
- Avoid redundant requests and unnecessary refetching.
- Enable dependent queries only when their required parameters are available.
- Do not introduce custom caching or request abstractions when Refine already provides the required behavior.
- Do not silently swallow API errors or expose authentication credentials in logs.
- Preserve the responsibilities of existing Refine providers.
- Keep provider-level API communication in the appropriate provider.
- Do not call React hooks inside provider functions or other non-React functions.
- Reuse existing request utilities where appropriate.

Use existing domain types and narrow caught `unknown` errors before reading fields. Clear prior errors before retry and render user-facing error feedback where applicable.

Follow the verification requirements in `AGENTS.md`. Verify the affected API and data-fetching flows.
