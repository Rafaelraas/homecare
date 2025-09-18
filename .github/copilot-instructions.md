# HomeCare Platform - AI Coding Agent Instructions

## Architecture Overview

This is a **full-stack homecare marketplace** with a monorepo structure containing:
- **Client**: React 18 + Vite + TailwindCSS + shadcn/ui components
- **Server**: Express.js with TypeScript + Passport.js authentication
- **Database**: PostgreSQL with Drizzle ORM + Neon serverless
- **Shared**: Common schemas and types via `shared/schema.ts`

### Key Domain Model
Three user roles: `client`, `professional`, `admin`. Professionals offer homecare services (cuidador, enfermeiro, fisioterapeuta, etc.) with availability schedules. Clients book services through a marketplace with Stripe payments.

## Critical Development Patterns

### 1. Shared Schema Pattern
**All database schemas, types, and validation live in `shared/schema.ts`**
- Uses Drizzle ORM with PostgreSQL enums and relations
- Zod schemas auto-generated with `createInsertSchema()`/`createSelectSchema()`
- Types exported: `InsertUser`, `User`, `ProfessionalWithUser`, `ServiceRequestWithDetails`
- **Always import types from `@shared/schema`**, never duplicate

### 2. Authentication Flow
- Session-based auth with `express-session` + PostgreSQL store
- Custom password hashing with `scrypt` (see `server/auth.ts`)
- Client uses `useAuth()` hook with React Query for state management
- Protected routes via `<ProtectedRoute>` component
- **Auth endpoints**: `/api/register`, `/api/login`, `/api/logout`, `/api/user`

### 3. API + Frontend Integration
- Server exposes REST API at `/api/*` routes
- Client uses TanStack Query with custom `apiRequest()` utility
- Shared validation schemas ensure type safety across boundaries
- 401 responses handled gracefully with `on401: "returnNull"`

### 4. Component Architecture
- **shadcn/ui components** in `client/src/components/ui/`
- Custom components follow naming: `kebab-case.tsx`
- Layout components in `client/src/components/layout/`
- Pages in role-specific folders: `client/`, `professional/`, `admin/`

### 5. Routing Convention
Uses **wouter** (not React Router):
```tsx
// Route definitions
<Route path="/professional/:id" component={ProfessionalProfile} />
<ProtectedRoute path="/booking/:professionalId" component={BookingPage} />

// Navigation
import { Link, useLocation } from "wouter";
const [, setLocation] = useLocation();
```

## Essential Commands & Workflows

### Development
```bash
npm run dev          # Starts both client and server in development
npm run build        # Builds for production  
npm run check        # TypeScript type checking
npm run db:push      # Push schema changes to database
```

### Database Management
- Schema defined in `shared/schema.ts` with Drizzle
- Uses `drizzle.config.ts` pointing to Neon PostgreSQL
- Run `npm run db:push` after schema changes
- Sessions table required for authentication

### File Structure Rules
- **Absolute imports**: Use `@/` for client src, `@shared/` for shared code
- **Server code**: Only in `server/` directory
- **Client code**: Only in `client/src/`
- **Shared types**: Only in `shared/`

## Integration Points

### Payment Flow
- Stripe integration for service bookings
- Payment intents stored in `serviceRequests.stripePaymentIntentId`
- Platform fee calculation: `totalAmount - professionalAmount`

### File Upload
- Multer middleware configured for 5MB limit
- Used for professional document verification and profile images
- Storage handled via custom `storage.ts` module

### Real-time Features
- WebSocket support via `ws` package (see `package.json`)
- Session persistence across WebSocket connections

## Project-Specific Conventions

### Error Handling
- Server errors caught by global middleware in `server/index.ts`
- Client errors handled via TanStack Query error boundaries
- Toast notifications using custom `useToast()` hook

### Data Fetching
```tsx
// Standard pattern
const { data: professionals = [] } = useQuery<ProfessionalWithUser[]>({
  queryKey: ["/api/professionals/search"],
});
```

### Form Handling
- React Hook Form + Zod resolver pattern
- Schemas imported from `@shared/schema`
- shadcn/ui form components with proper validation

### Environment Setup
- Runs in VS Code dev container (Ubuntu 24.04.2 LTS)
- Configured for Replit deployment
- Uses dotenv for environment variables

## Anti-Patterns to Avoid

- ❌ Don't duplicate types between client/server - use shared schema
- ❌ Don't use React Router syntax - this project uses wouter
- ❌ Don't bypass the authentication middleware
- ❌ Don't ignore the monorepo structure - keep concerns separated
- ❌ Don't use relative imports for cross-boundary dependencies

## Quick Start Checklist

1. Check `shared/schema.ts` for data models and types
2. Review `server/routes.ts` for available API endpoints  
3. Check `client/src/App.tsx` for routing structure
4. Use `server/storage.ts` for database operations
5. Follow existing patterns in `client/src/pages/` for new features