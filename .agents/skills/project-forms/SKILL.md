---
name: project-forms
description: Create or update typed forms and validation in this React, MUI, React Hook Form, and Yup project. Use for field behavior, validation, submit and cancel flows; not for unrelated API or layout work.
---

# Project forms

Read `AGENTS.md`, `docs/coding-conventions.md`, and the nearest existing feature form before editing. Follow `AGENTS.md` where older examples differ. This skill supplements those rules for forms in all current and future modules.

1. Reuse the feature's type in `src/types/pages/<feature>/`, schema in `src/schemas/<feature>/`, and form component in `src/components/pages/<feature>/`. Keep navigation, data lookup, and submit/cancel orchestration in the page. Keep field rendering, form state, and validation in the reusable form component. Delegate API operations to the appropriate hooks.
2. Keep one typed contract through `useForm<T>()`, `ObjectSchema<T>`, `yupResolver`, and `defaultValues`. Use `import type` for type imports. Follow the nearby feature's `I` prefix when it already uses one.
3. Bind MUI inputs with `register` where suitable and `Controller` for controlled fields. Show field errors, preserve values when editing, and submit through `handleSubmit` with `noValidate`.
4. Confirm create, edit, validation, submit, and cancel behavior relevant to the change. For async submit, clear the previous error before retry and render a useful error message.

## Form behavior

- Use React Hook Form as the source of truth for form state.
- Use camelCase filenames, lower-case feature folders, and `@/` internal imports. Preserve strict TypeScript checks; do not use `any` or `as any`.
- Avoid duplicating field values in local component state.
- Initialize or reset edit forms when asynchronous data becomes available, following the existing feature pattern.
- Do not overwrite dirty form values on background refetches.
- Prevent duplicate submissions while a mutation is pending.
- Use Yup as the primary client-side form validation solution.
- Keep client-side validation rules in the feature's Yup schema.
- Avoid duplicating validation logic in components, event handlers, or submit handlers.
- Do not introduce alternative form management or validation libraries without explicit approval.
- Preserve the existing mapping between form values and API payloads.
- Narrow caught `unknown` errors before reading fields; map backend field errors using `setError` when applicable.
- Reuse existing form components and validation utilities.
- Avoid unnecessary `watch`, `useEffect`, and `setValue` calls.
- Preserve existing navigation behavior after successful submission or cancellation.

When the task also changes data fetching, follow `project-api-hooks`; for UI changes, also follow `project-ui` and use `impeccable` as required by `AGENTS.md`.

Follow the verification requirements in `AGENTS.md`. Verify the affected form behavior manually, including mobile and desktop layouts when relevant.
