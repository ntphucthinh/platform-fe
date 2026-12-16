---
name: project-ui
description: Implement or refine admin pages and shared UI in this MUI and Refine project, including routes, navigation, tables, responsive layout, and design-system consistency. Use for project-specific UI integration.
---

# Project UI

Read `AGENTS.md`, `docs/coding-conventions.md`, `PRODUCT.md`, `DESIGN.md`, and the affected page or shared component before editing. Follow `AGENTS.md` where older examples differ. This skill supplements those rules for UI in all current and future modules. Use the `impeccable` skill for UI design, critique, polish, or audit; this skill supplies the project's integration details.

1. Reuse `AdminLayout`, `Header`, `Sidebar`, and `HeaderTitle`. Keep `/login` outside the admin layout. Place page titles inside page content with `<HeaderTitle>`.
2. When adding a managed resource, update its nested route in `src/providers/routerProvider.tsx` and metadata in `src/router/resources.ts`; add sidebar navigation when users should reach it there. Preserve Refine's `routerProvider`, `authProvider`, `resources`, and `syncWithLocation: true` configuration, and the admin catch-all `ErrorComponent`.
3. Build with MUI and theme tokens. Put shared visual defaults in `src/theme/theme.ts` or `lightTheme.ts`; use local `sx` for feature details. Check light and dark themes where the changed surface supports both.
4. Use typed `DataGrid` columns (such as `GridColDef<Item>`) and shared `tableSx` from `src/components/ui/table/tableStyles.ts` for admin tables. Preserve pagination, non-selectable rows, and the custom no-results pattern unless the task changes them.
5. Check the changed page at mobile and desktop widths, including drawer behavior, overflow, empty states, and keyboard-visible controls.

## UI implementation rules

- Reuse existing shared components before creating new ones.
- Use camelCase filenames, lower-case feature folders, `@/` internal imports, and `import type` for type-only imports. Preserve strict TypeScript checks; do not use `any` or `as any`.
- Preserve loading, error, empty, and success states.
- Use semantic elements and accessible labels.
- Provide accessible names for icon-only buttons.
- Preserve keyboard navigation and visible focus states.
- Prefer MUI `sx` and theme tokens over raw inline styles and hardcoded colors.
- Extract repeated sx definitions when they represent a meaningful shared styling pattern.
- Keep feature-specific styling local.
- Do not modify global theme or shared components to solve a feature-specific styling issue.
- Keep pages and presentation components free of direct HTTP requests and service calls.
- Allow route-level pages to consume hooks and orchestrate navigation, data lookup, and mutations.
- Keep reusable presentation components focused on rendering and user interaction.
- Preserve existing user-facing terminology and localization conventions.

For forms or API flows, also follow `project-forms` or `project-api-hooks` as appropriate.

Follow the verification requirements in `AGENTS.md`. Verify the affected UI behavior, responsive layouts, and supported themes.
