# AGENTS.md

The primary coding standards are defined in `docs/coding-conventions.md`. This file contains the operational rules that all AI agents must follow.

## Instruction Precedence

- Follow `AGENTS.md` for project-wide rules and architectural constraints.
- Follow relevant `SKILL.md` files for task-specific workflows.
- Follow `docs/coding-conventions.md` for detailed coding standards.
- Follow `PRODUCT.md` for product requirements and boundaries.
- Follow `DESIGN.md` for visual and interaction guidelines.
- If project instructions conflict, follow `AGENTS.md` and report unresolved ambiguity.

## Project Overview

This is a Vite React admin UI scaffold. API communication and data fetching are organized via Refine built-in hooks and feature-based React Custom Hooks in `src/hooks/<feature>/`. Refine's `routerProvider` and `authProvider` manage routing and authentication. Components and pages never call APIs directly; no `services` layer is used.

## Tech Stack

- React 19 + TypeScript 6 (strict)
- Vite 8
- Refine core with the React Router integration and Refine MUI error component
- React Router DOM 7
- MUI 9, MUI X Data Grid, Emotion, and Sass
- React Hook Form + Yup (`@hookform/resolvers`)
- Impeccable (Design system & UI anti-pattern detection via `PRODUCT.md` and `DESIGN.md`)

## Project Structure

- `PRODUCT.md` — Product vision, target personas, design principles, and boundaries.
- `DESIGN.md` — Design system specs, color tokens, typography, component rules, and anti-patterns.
- `src/providers/routerProvider.tsx` — application providers, Refine setup, and route tree.
- `src/providers/authProvider.ts` — Refine `authProvider` implementation bridging authentication hooks and session state.
- `src/router/resources.ts` — Refine resource metadata.
- `src/pages/<feature>/` — route-level pages; user list/create/edit are the example.
- `src/components/pages/<feature>/` — reusable feature UI, such as `UserForm`.
- `src/components/ui/` — shared layout, header, sidebar, and table UI.
- `src/components/theme/` and `src/theme/` — MUI provider, theme, palette, and component overrides.
- `src/schemas/<feature>/` — Yup validation schemas for the corresponding feature.
- `src/hooks/<feature>/` and `src/hooks/common/` — React custom hooks organized by domain/feature (e.g., `src/hooks/auth/`, `src/hooks/common/`).
- `src/types/pages/<feature>/` — TypeScript interfaces and types used by route-level pages and their forms.
- `src/types/ui/` and `src/types/theme/` — shared UI-context and theme-layout interfaces.
- `src/constants/` — local shared constants and mock data.
- `src/config/env.ts` — typed access point currently exposing Vite env values.

## Core Development Rules

- Preserve `strict`, `noUnusedLocals`, and `noUnusedParameters`; do not disable TypeScript or ESLint checks.
- Do not use `any` or `as any`. Handle caught errors as `unknown` and narrow them before reading fields.
- Follow the strict API hierarchy: 1) Refine built-in hooks, 2) React Custom Hooks (in `src/hooks/<feature>/`), 3) No `services` layer. Never write direct API calls (`fetch`/`axios`) or invoke service methods directly inside components or pages.
- The hook-based API architecture is the shared standard for all current and future modules. Apply it when adding or changing API/data-fetching flows; keep unrelated existing modules outside the task's refactoring scope.
- Reuse existing domain types, shared UI, schemas, theme, and routes before adding equivalents.
- Keep unrelated generated/starter assets and legacy SCSS untouched unless the requested change concerns them.
- Inspect existing implementations before making changes.
- Prefer simple, readable, and maintainable solutions.
- Avoid over-engineering and premature optimization.
- Avoid unnecessary abstractions and defensive logic.
- Do not implement speculative requirements or unsupported edge cases.
- Do not introduce unsupported API response formats.
- Preserve existing business logic and public contracts unless explicitly requested otherwise.
- Keep changes focused on the requested task.
- Do not add dependencies without approval.
- Verify assumptions against existing code and documentation.
- Ask for clarification when missing requirements would materially affect implementation.
- Do not commit or push without explicit permission.

## Skill Selection

- API flows, authentication, mutations, uploads, and domain hooks: `project-api-hooks`.
- Forms, validation, and submission: `project-forms`.
- Pages, layouts, navigation, tables, and shared UI: `project-ui`.
- UI design, critique, visual polish, and audits: `impeccable`.

Apply multiple skills when a task crosses their boundaries.

## API Architecture & Hook Conventions

When communicating with backend APIs or fetching data:

1. **Priority 1: Refine Built-in Hooks**
   - Always evaluate and prioritize Refine's built-in hooks first:
     - Data hooks: `useList`, `useOne`, `useMany`, `useCreate`, `useUpdate`, `useDelete`, `useCustom`, `useCustomMutation`.
     - Auth hooks: `useLogin`, `useLogout`, `useGetIdentity`, `useIsAuthenticated`, `useCheckError`.
   - Do NOT create a custom hook merely to wrap a Refine hook without adding tangible value or logic.
2. **Priority 2: React Custom Hooks**
   - Create custom hooks under `src/hooks/<feature>/` only when Refine hooks do not satisfy the use case (e.g., package-level data, specialized external lookups) or when complex business logic and data transformations need encapsulation for reuse.
   - Keep API-related orchestration and domain-specific transformations in hooks.
   - Reuse loading, error, and mutation states provided by Refine.
   - Keep pure utility functions outside hooks when appropriate.
   - Allow route-level pages to consume hooks and orchestrate navigation, data lookup, and mutations.
   - Do not make direct HTTP requests or service calls inside pages or components.
   - Reuse hooks across components whenever multiple components share the same API or data source.
3. **Priority 3: No Services Layer**
   - Do not implement or use a `services` layer for API communication.
   - Organize API flows through Refine hooks, custom hooks, existing providers, and request utilities.
   - Preserve provider-level request handling in the appropriate Refine provider.
   - Do not call React hooks inside provider functions or other non-React functions.
   - Reuse existing request utilities where appropriate.
4. **Scope of Application**
   - Apply the established API and hook architecture across all current and future modules, including CRUD, media uploads, external lookups, and asynchronous data flows.
   - Keep feature-specific hooks and API-related orchestration in `src/hooks/<feature>/`.
   - Place reusable hooks shared across modules in `src/hooks/common/`.
   - New modules must follow the shared architecture from the start.
   - When modifying existing API or data-fetching flows, align the affected code with the established architecture only to the extent necessary for the requested change.
   - Do not refactor unrelated modules.
   - Domain-specific rules supplement the shared architecture; they do not limit its scope.

### Authentication (Auth) Rules
- Use Refine auth hooks for component-level authentication flows.
- Preserve authentication and session management responsibilities in the existing `authProvider` and authentication utilities.
- Prioritize integration with Refine's `authProvider` (`useLogin`, `useLogout`, `useGetIdentity`, `useIsAuthenticated`).
- Never call Auth APIs or service methods directly inside Pages or Components.
- Do not migrate Auth logic to a new services layer.
- Preserve existing token management, CSRF token handling, and session persistence in `src/utils/auth.ts` (`localStorage` keys, expiration checks, refresh tokens).
- Maintain existing login, logout, and route authorization behaviors without alteration.

### Geographical Data Rules (globalGeoService)
- Extract and expose all geographical data (countries, provinces/states, coordinates, location helpers) via React Custom Hooks under `src/hooks/common/` (e.g., `useCountries`, `useStatesByCountry`, `useGlobalGeo`).
- Prioritize Refine hooks if a backend API becomes available; otherwise use custom hooks with package/cached data.
- Components and Pages must not execute HTTP requests or invoke service methods directly.
- Do not create an additional services layer for this data.

## Naming and TypeScript

- Use camelCase filenames and lower-case feature folders, following `userForm.tsx`, `headerTitle.tsx`, and `pages/users/`.
- Components and exported type names use PascalCase.
- Interfaces follow the existing feature convention. Existing form/domain interfaces use an `I` prefix, such as `IUserFormData`; preserve this convention when adding related interfaces.
- Use camelCase variables/functions, SCREAMING_SNAKE_CASE for constants (`MOCK_USERS`, `ROLE_OPTIONS`), and string-literal unions for the current role/status domains. There are no enums in the codebase.
- Type imports use `import type`. Use the concrete types supplied by dependencies (for example `GridColDef<UserItem>`).

## Type and Interface Rules

- Put page-specific interfaces and types in `src/types/pages/<feature>/`. Put form-specific definitions in that feature's type file when they only serve that page or feature.
- Reuse an existing interface or type before creating one. Do not duplicate the same object contract across files.
- Use `interface` for object contracts when that is the convention of the nearby feature; use `type` for unions, aliases, and composed types where appropriate.
- Preserve the local `I`-prefixed form/domain interface convention where it exists; do not apply it to unrelated interfaces solely for consistency.
- Type-only imports must use `import type`.

Current form type flow:

```text
src/types/pages/auth/login.ts
  ILoginFormData
    → src/schemas/auth/loginSchema.ts: ObjectSchema<ILoginFormData>
      → src/pages/auth/login.tsx: useForm<ILoginFormData>()

src/types/pages/users/user.ts
  IUserFormData
    → src/schemas/users/userSchema.ts: ObjectSchema<IUserFormData>
      → src/components/pages/users/userForm.tsx: useForm<IUserFormData>()
```

## Imports

- Use the configured `@/` alias for internal imports; it is the alias used throughout source. Although `~/` is configured in TypeScript, it is not used by the application—do not introduce it.
- Keep third-party imports before internal imports. Follow the surrounding file's quote and semicolon style; the source is not fully uniform.

## React, Layout, and State

- Use function components. Pages set their title with `<HeaderTitle>…</HeaderTitle>` inside the page content.
- Auth is not enforced on public routes: `/login` is a standalone route; admin routes render within `AdminLayout`. Preserve this route/layout split.
- Use React Router's `useNavigate`/`useParams` for current imperative navigation and URL parameters.
- Use local `useState` for local UI state when appropriate.
- Use React Hook Form for form state.
- Use Refine query and mutation mechanisms for server state.
- Avoid duplicating derived state or server state in local state.
- Reuse existing shared state and context patterns, including `HeaderTitleContext`.
- Do not introduce a new state management library without a concrete requirement and approval.
- Keep responsive layout behavior in `AdminLayout`/`Sidebar` (MUI breakpoints, permanent desktop drawer and temporary mobile drawer).

## Refine and Routing

- Keep Refine configured in `AppProvider` with `routerProvider`, `authProvider`, `resources`, and `syncWithLocation: true`.
- When adding a managed resource, update both `src/router/resources.ts` and the nested routes in `routerProvider.tsx`; update sidebar navigation when it should be visible.
- Leverage Refine data hooks and auth hooks (`useLogin`, `useLogout`, `useGetIdentity`) where applicable.
- Keep the admin catch-all route using Refine's `ErrorComponent`; use `Navigate` for intentional redirects such as the users index/settings behavior.

## UI and MUI

- Build UI from MUI components and `sx` props, as existing pages do. Reuse `CustomThemeProvider`, `appTheme`, and palette tokens (`primary.main`, `text.secondary`, `background.*`) where suitable.
- Adhere to the design system and tokens specified in `PRODUCT.md` and `DESIGN.md`. Avoid generic AI anti-patterns (such as arbitrary gradient glows, missing visual hierarchy, unnecessary card wrapping, low-contrast text, or inconsistent border radiuses).
- Use the Impeccable skill (`/impeccable polish`, `/impeccable critique`, `/impeccable audit`) when creating or refining UI components to ensure professional polish and craft.
- Extend global visual defaults in `src/theme/theme.ts`/`lightTheme.ts`, not by duplicating broad overrides in each feature. Local `sx` is appropriate for feature-specific layout/detail styling.
- Reuse `AdminLayout`, `Header`, `Sidebar`, and `HeaderTitle`; do not recreate a feature-local shell.
- For admin tables, use `DataGrid` with typed columns and reuse `tableSx` from `components/ui/table/tableStyles.ts`. Preserve its paging, non-selectable rows, and custom no-results pattern unless requirements differ.

## Forms and Validation

- Use React Hook Form as the primary form state management solution.
- Use Yup as the primary client-side form validation solution.
- Integrate Yup with React Hook Form through `yupResolver`.
- Use typed `useForm<T>()`, `ObjectSchema<T>`, and `defaultValues`.
- Keep validation schemas in `src/schemas/<feature>/` and corresponding types in `src/types/pages/<feature>/`.
- Keep client-side validation rules in Yup schemas instead of duplicating them in components, event handlers, or submit handlers.
- Bind MUI fields through `register` where suitable and `Controller` for controlled fields.
- Display validation errors through React Hook Form's `formState.errors`.
- Submit forms through `handleSubmit` and use `noValidate` to disable native browser validation.
- Map backend field validation errors using `setError` when applicable.
- Do not duplicate form state in local component state.
- Do not introduce alternative form management or validation libraries without explicit approval.
- Keep reusable form presentation in `src/components/pages/<feature>/`; route pages own navigation, data lookup, and submit/cancel orchestration.

## Data, Errors, and Environment

- `MOCK_USERS` in `src/constants/user.ts` is the present users data source. Treat it as read-only fixture data unless the task explicitly adds a state/API flow.
- Existing error UI is an inline MUI `Alert` on login. For new async flows, clear prior error before retry, render user-facing error feedback, and narrow unknown errors safely.
- Read Vite settings through `env` in `src/config/env.ts`. Use only `VITE_*` values; never commit `.env` files.
- Never place secrets in client-side environment variables.
- Do not expose authentication credentials, tokens, or sensitive configuration in logs.

## Verification

### Source Code Changes

- Run `npm run lint`.
- Run `npm run build`.

### UI and Styling Changes

- Run `npm run impeccable:detect`.
- Verify affected mobile and desktop layouts.
- Check supported light and dark themes where applicable.

### Manual Verification

- There is currently no configured test runner.
- Verify affected API, authentication, form, routing, and UI flows.
- Use Playwright when browser verification is appropriate and available.

### General Rules

- Run shared verification commands once after cross-skill changes are complete.
- Skip unrelated checks for documentation-only changes.
- Review the final diff for unrelated changes.
- Report failed, skipped, or unavailable checks and their reasons.
- Do not claim verification succeeded unless it was actually executed.

## Definition of Done

- New files are placed in the appropriate feature/shared layer and imports use `@/`.
- Routes, Refine resources, and sidebar entries agree when a navigable resource changes.
- Forms have matching typed schema, defaults, validation messages, and submit/cancel behavior.
- UI follows the shared theme/layout/table patterns, aligns with `DESIGN.md`, and works at mobile and desktop breakpoints where relevant.
- API calls and data fetching follow the Refine hooks -> Custom Hooks priority; no direct API calls or service invocations in components/pages.
- All added or modified API/data-fetching flows conform to the shared hook-based architecture, with feature-specific hooks in `src/hooks/<feature>/` and cross-module hooks in `src/hooks/common/`.
- All applicable verification checks defined in the Verification section pass.
- Failed, skipped, or unavailable checks are reported.

## Logging in during browser testing (Playwright)

Since Playwright uses independent profiles, the system will redirect to the `admin/login` page if a session has expired. In such cases, the agent can perform a login using the credentials provided below. This is a "seed account" intended exclusively for the local development environment; it does not represent credentials for the production environment.

| Field | Value |
| --- | --- |
| email | `admin@platform.com` |
| password | `123456` |

- Verify the target environment and login route before authentication.
- Use the seed account only in the local development environment.
- Never use local seed credentials against staging or production.
- Prefer credentials supplied through local test configuration.
- Do not expose credentials in logs or final responses.

## Final Response

- Summarize the changes concisely.
- Explain important implementation decisions when relevant.
- List affected files.
- Report verification results and remaining issues.
- Identify assumptions and limitations.
- Do not claim unverified results.
