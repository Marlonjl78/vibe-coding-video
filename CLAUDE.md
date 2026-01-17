# CLAUDE.md - AI Assistant Guide

This document provides comprehensive guidance for AI assistants working on this Wasp full-stack web application project. It covers the codebase structure, development workflows, and key conventions.

## Project Overview

This is a **Vibe Coding Video Series Starter Repository** - an educational project demonstrating how to build a full-featured, collaborative envelope budgeting web application using AI assistance. The application is inspired by YNAB (You Need A Budget).

### Tech Stack

- **Framework:** [Wasp](https://wasp-lang.dev/) v0.16.3 - Full-stack DSL integrating React, Node.js, and Prisma
- **Frontend:** React with TypeScript
- **UI Components:** [Shadcn/ui](https://ui.shadcn.com/) (Radix UI + Tailwind CSS)
- **Database:** PostgreSQL with Prisma ORM
- **Styling:** Tailwind CSS with CSS variable-based theming
- **State Management:** TanStack React Query, React Context
- **Forms:** React Hook Form with Zod validation

## Quick Reference

### Common Commands

```bash
wasp start              # Start dev server (frontend + backend)
wasp db start           # Start PostgreSQL (requires Docker)
wasp db migrate-dev     # Run database migrations
npm install             # Install dependencies
```

### Key File Locations

| File/Directory | Purpose |
|----------------|---------|
| `main.wasp` | Application configuration (routes, pages, operations, auth) |
| `schema.prisma` | Database schema (Prisma models) |
| `src/features/` | Feature-organized code (primary code structure) |
| `src/components/` | Reusable UI components |
| `src/components/ui/` | Shadcn/ui components |
| `src/hooks/` | Custom React hooks |
| `src/context/` | React Context providers |
| `src/config/` | Application configuration |
| `.cursor/rules/` | AI guidance rules (8 markdown files) |
| `ai/` | AI-generated documentation and prompts |

## Project Structure

```
vibe-coding-video/
├── src/
│   ├── features/           # Feature-based code organization
│   │   ├── auth/           # Authentication (login/signup)
│   │   ├── dashboard/      # Main dashboard
│   │   ├── tasks/          # Task management
│   │   ├── users/          # User management
│   │   ├── chats/          # Chat functionality
│   │   ├── apps/           # Apps showcase
│   │   ├── settings/       # Settings (account, profile, appearance)
│   │   └── errors/         # Error pages (401, 403, 404, 500, maintenance)
│   ├── components/
│   │   ├── layout/         # Layout components (sidebar, header, nav)
│   │   └── ui/             # Shadcn/ui components
│   ├── hooks/              # Custom React hooks
│   ├── context/            # React Context providers
│   ├── config/             # Configuration (querySetup, serverSetup)
│   ├── lib/                # Utility functions
│   └── main.tsx            # Root component
├── ai/                     # AI documentation
│   ├── example-prompts.md  # Prompts used in video series
│   ├── example-prd.md      # Product Requirements Document
│   └── example-plan.md     # Implementation plan
├── migrations/             # Database migrations
├── .cursor/rules/          # AI guidance rules
├── main.wasp               # Wasp configuration
├── schema.prisma           # Database schema
├── tailwind.config.cjs     # Tailwind configuration
└── package.json            # Dependencies
```

## Development Conventions

### Import Rules

**Critical:** Import paths must follow these patterns:

```typescript
// ✅ CORRECT - Wasp imports in .ts/.tsx files
import { Task } from 'wasp/entities'
import type { GetTasks } from 'wasp/server/operations'
import { getTasks, useQuery } from 'wasp/client/operations'
import { LoginForm } from 'wasp/client/auth'
import { useAuth } from 'wasp/client/auth'
import { HttpError } from 'wasp/server'

// ❌ WRONG - Never use @wasp
import { getTasks } from '@wasp/...'
```

```wasp
// ✅ CORRECT - In main.wasp, use @src/ prefix
component: import { LoginPage } from "@src/features/auth/login"
fn: import { getTasks } from "@src/features/tasks/operations"

// ❌ WRONG
component: import { LoginPage } from "@client/pages/auth/LoginPage"
```

### Feature Organization Pattern

Each feature follows this self-contained structure:

```
src/features/{featureName}/
├── index.tsx              # Main page component
├── components/            # Feature-specific components
│   ├── columns.tsx        # Data table columns
│   ├── data-table.tsx     # Main table
│   └── {feature}-dialogs.tsx
├── context/
│   └── {feature}-context.tsx  # Local state management
├── data/
│   ├── schema.ts          # Zod schema and TypeScript types
│   └── {feature}.ts       # Data utilities/mock data
└── operations.ts          # Wasp operations (queries/actions)
```

### Wasp Configuration Regions

Use `//#region` directives to organize `main.wasp`:

```wasp
//#region Auth Routes
route SignupRoute { path: "/sign-up", to: Signup }
page Signup {
  component: import { Signup } from "@src/features/auth/signup"
}
//#endregion

//#region Budget Feature
// ... budget routes, queries, actions
//#endregion
```

### Database Schema Rules

- Define models in `schema.prisma`, NOT as entities in `main.wasp`
- Run `wasp db migrate-dev` after schema changes
- User model managed by Wasp auth (don't add username/password fields)

```prisma
// schema.prisma
model User {
  id        String   @id @default(uuid())
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  isActive  Boolean  @default(true)
}
```

### Operations Pattern

Combine queries and actions in a single `operations.ts` file per feature:

```typescript
// src/features/tasks/operations.ts
import { HttpError } from 'wasp/server'
import type { GetTasks, CreateTask } from 'wasp/server/operations'
import type { Task } from 'wasp/entities'

// Query
export const getTasks: GetTasks<void, Task[]> = async (_args, context) => {
  if (!context.user) {
    throw new HttpError(401, 'Not authorized')
  }
  return context.entities.Task.findMany({
    where: { userId: context.user.id }
  })
}

// Action
export const createTask: CreateTask<{ title: string }, Task> = async (args, context) => {
  if (!context.user) {
    throw new HttpError(401, 'Not authorized')
  }
  return context.entities.Task.create({
    data: { title: args.title, userId: context.user.id }
  })
}
```

**In main.wasp:**

```wasp
query getTasks {
  fn: import { getTasks } from "@src/features/tasks/operations",
  entities: [Task]
}

action createTask {
  fn: import { createTask } from "@src/features/tasks/operations",
  entities: [Task]
}
```

### Client-Side Usage

```typescript
// Using queries
import { getTasks, useQuery } from 'wasp/client/operations'

const { data: tasks, isLoading, error } = useQuery(getTasks)

// Using actions - call directly (no hook needed for basic usage)
import { createTask } from 'wasp/client/operations'

const handleCreate = async () => {
  await createTask({ title: 'New Task' })
}
```

## UI Patterns

### Component Pattern

All feature pages follow this structure:

```tsx
// src/features/{feature}/index.tsx
import { FeatureProvider } from './context/{feature}-context'
import { Header } from '@/components/layout/header'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { ThemeSwitch } from '@/components/theme-switch'
import { Search } from '@/components/search'
import { Main } from '@/components/layout/main'
import { FeatureDialogs } from './components/{feature}-dialogs'

export default function FeaturePage() {
  return (
    <FeatureProvider>
      <Header>
        <Search />
        <ThemeSwitch />
        <ProfileDropdown />
      </Header>
      <Main>
        {/* Feature content */}
      </Main>
      <FeatureDialogs />
    </FeatureProvider>
  )
}
```

### Context Pattern for Feature State

```tsx
// src/features/{feature}/context/{feature}-context.tsx
import { createContext, useContext, useState, ReactNode } from 'react'

type FeatureDialogType = 'create' | 'update' | 'delete'

interface FeatureContextType {
  open: FeatureDialogType | null
  setOpen: (type: FeatureDialogType | null) => void
  currentRow: FeatureItem | null
  setCurrentRow: (row: FeatureItem | null) => void
}

const FeatureContext = createContext<FeatureContextType | null>(null)

export function FeatureProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<FeatureDialogType | null>(null)
  const [currentRow, setCurrentRow] = useState<FeatureItem | null>(null)

  return (
    <FeatureContext.Provider value={{ open, setOpen, currentRow, setCurrentRow }}>
      {children}
    </FeatureContext.Provider>
  )
}

export function useFeature() {
  const context = useContext(FeatureContext)
  if (!context) throw new Error('useFeature must be used within FeatureProvider')
  return context
}
```

### Styling with Tailwind

- Use `cn()` utility for conditional classes: `import { cn } from '@/lib/cn'`
- CSS variable-based theming with dark mode support
- Responsive design with Tailwind prefixes: `sm:`, `md:`, `lg:`

```tsx
import { cn } from '@/lib/cn'

<div className={cn(
  'p-4 rounded-lg',
  isActive && 'bg-primary text-primary-foreground'
)} />
```

## Authentication

### Auth Configuration (main.wasp)

```wasp
app myApp {
  auth: {
    userEntity: User,
    methods: {
      usernameAndPassword: {},
      // google: {},  // Optional
      // github: {},  // Optional
    },
    onAuthFailedRedirectTo: "/login",
    onAuthSucceededRedirectTo: "/",
  }
}
```

### Using Auth in Components

```typescript
import { useAuth } from 'wasp/client/auth'

function MyComponent() {
  const { data: user, isLoading } = useAuth()

  if (isLoading) return <div>Loading...</div>
  if (!user) return <div>Please log in</div>

  return <div>Hello, {user.username}!</div>
}
```

### Auth Pages

```tsx
// src/features/auth/login.tsx
import { LoginForm } from 'wasp/client/auth'
import { Link } from 'react-router-dom'

export function Login() {
  return (
    <div>
      <LoginForm />
      <Link to="/sign-up">Don't have an account? Sign up</Link>
    </div>
  )
}
```

## Error Handling

### Server-Side

```typescript
import { HttpError } from 'wasp/server'

export const myAction = async (args, context) => {
  if (!context.user) {
    throw new HttpError(401, 'Not authorized')
  }

  try {
    // Operation logic
    return { success: true, data: result }
  } catch (error) {
    console.error('Operation failed:', error)
    throw new HttpError(500, 'Operation failed')
  }
}
```

### Query Configuration

The app has global error handling in `src/config/querySetup.ts`:
- 401 errors redirect to `/login`
- 403, 404, 500, 503 errors redirect to respective error pages
- Toast notifications for errors

## Documentation Workflow

When implementing features, document them in `ai/docs/`:

1. One markdown file per feature: `ai/docs/{featureName}.md`
2. Include: operations specifications, data models, user workflows
3. Point to implementation files rather than duplicating code
4. Update documentation when modifying features
5. Reference these docs when writing related code

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Import not working | Use `'wasp/...'` not `'@wasp/...'` |
| Entity not available in operation | Add entity to operation definition in `main.wasp` |
| Auth not working | Check auth config in `main.wasp`, ensure `userEntity` matches |
| Database changes not reflected | Run `wasp db migrate-dev` |
| Build errors | Check import paths, ensure dependencies installed |

## Additional Resources

- **Cursor Rules:** `.cursor/rules/` contains 8 detailed markdown files for AI guidance
- **Example Prompts:** `ai/example-prompts.md` - PRD, Plan, and Doc prompts
- **Implementation Plan:** `ai/example-plan.md` - Phased development approach
- **Wasp Docs:** https://wasp-lang.dev/docs

## Implementation Plan Status

The project follows a 5-phase implementation approach for the budgeting app:

- **Phase 1:** Core Setup & Basic Budget Management - COMPLETE
- **Phase 2:** Manual Transaction Entry & Assignment - COMPLETE
- **Phase 3:** Collaboration on Budgets - COMPLETE
- **Phase 4:** CSV Import & Mapping - PENDING
- **Phase 5:** Security Review & Refinement - PENDING

See `ai/example-plan.md` for detailed task breakdowns.
