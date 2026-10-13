# Project rules

- Keep authentication return-path validation and one-time storage in `src/lib/authNavigation.ts`; OAuth must return to a public origin before navigating to a protected destination to avoid hydration races.
- Use the existing BlitzButton and semantic theme tokens for authentication controls so login and signup follow the app theme.