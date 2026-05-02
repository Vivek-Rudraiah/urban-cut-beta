# Repository Guidelines

## Project Structure & Module Organization
- **Architecture**: Vite-powered React application using TypeScript. The UI is built with Tailwind CSS and Shadcn UI (Radix-based components).
- **Backend Integration**: Supabase is utilized for Authentication, Database, and Real-time functionality.
- **Data Layer**: Centralized in `src/lib`, featuring Supabase clients, data adapters, and global state management (e.g., `booking-store.ts`).
- **Business Logic**: Hooks in `src/hooks` encapsulate logic for authentication, data fetching, and shared UI state (e.g., `use-toast.ts`).
- **Parallel Implementations**: `src/pages` contains standard and Supabase-integrated versions of key pages (e.g., `Home.tsx` vs `HomeSupabase.tsx`), indicating an ongoing migration process.

## Build, Test, and Development Commands
- `npm run dev`: Start the Vite development server.
- `npm run build`: Generate a production build.
- `npm run lint`: Run ESLint to identify code quality issues.
- `npm run test`: Execute the test suite using Vitest.
- `npm run test:watch`: Run Vitest in interactive watch mode.

## Coding Style & Naming Conventions
- **TypeScript**: The project uses a permissive configuration (`strict: false`, `noImplicitAny: false`).
- **Imports**: The `@/` alias is mapped to the `src/` directory for cleaner imports.
- **Component Organization**: PascalCase filenames are used for React components. Shadcn/ui components are stored in `src/components/ui`.
- **Styling**: Tailwind CSS is the primary styling tool, supported by `tailwind-merge` and `clsx` for dynamic class management.
- **Naming**: Custom hooks are prefixed with `use-` (e.g., `use-supabase.ts`).

## Testing Guidelines
- **Framework**: Vitest serves as the test runner, integrated with React Testing Library for component testing.
- **Configuration**: Global test setup is handled in `src/test/setup.ts` and `vitest.config.ts`.

## Commit & Pull Request Guidelines
- **Commit History**: There is no strictly enforced commit convention. Historical commits vary from descriptive ("Built Urban Cut app") to generic ("Changes").
