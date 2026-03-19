# Wishlist App

## Overview

A full-stack wishlist web application that enables users to create, manage, and share wishlists with friends and family. The app features sustainability insights powered by AI, gift purchase coordination to prevent duplicate gifts, and support for categorizing items as products, experiences, or second-hand goods.

Key features:
- User authentication via Supabase Auth (email/password)
- Multiple wishlists per user with different types (General, Baby Registry, Wedding, Housewarming, Birthday)
- Shareable token-based links for each wishlist
- Item management with sustainability tracking (materials, new vs second-hand)
- AI-powered sustainability insights using OpenAI API
- Anonymous gift purchase coordination for shared wishlist viewers
- Social friends system: search for users, send/accept friend requests, view all friends' wishlists
- Gift exchange groups: Secret Santa with invite codes, match generation, item claiming
- Mobile-first responsive design with dark/light theme support

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Routing**: Wouter (lightweight client-side router)
- **State Management**: TanStack React Query for server state caching and synchronization
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Build Tool**: Vite with path aliases (@/ for client/src, @shared/ for shared)

The frontend follows a mobile-first design approach with consistent spacing units and a clean, utility-focused interface inspired by Apple HIG and Material Design principles.

### Backend Architecture
- **Runtime**: Node.js with Express
- **API Style**: RESTful endpoints under /api prefix
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Session Management**: express-session with connect-pg-simple for PostgreSQL-backed sessions

The server uses a modular structure with routes defined in server/routes.ts and database operations abstracted through a storage layer in server/storage.ts.

### Authentication
- **Provider**: Supabase Auth (email/password)
- **Client**: `@supabase/supabase-js` on both client and server
- **Token Flow**: Client gets JWT from Supabase, sends as Bearer token to API routes
- **Login Page Features**: Password visibility toggle (eye icon), friendly error messages (mapped from Supabase errors), forgot password flow (sends reset email via `resetPasswordForEmail`), password recovery handling (detects `PASSWORD_RECOVERY` event and shows update password form)
- **User ID Migration**: `/api/auth/user` handles migration from old Replit Auth IDs to Supabase UUIDs by looking up users by email and updating all related table references
- **Server Middleware**: `server/supabase-auth.ts` verifies tokens via Supabase `auth.getUser()`
- **User Data**: Stored in local PostgreSQL `users` table, keyed by Supabase user ID
- **Login Page**: `client/src/pages/auth.tsx` — email/password form with sign up/log in toggle
- **Auth Hook**: `client/src/hooks/use-auth.ts` — uses `onAuthStateChange` subscription

Note: Replit Auth (OIDC/Passport) code still exists in `server/replit_integrations/auth/` but is no longer wired up in routes.

### Data Storage
- **Database**: PostgreSQL (provisioned via Replit)
- **Schema Location**: shared/schema.ts using Drizzle ORM definitions
- **Migrations**: Managed via drizzle-kit with output to /migrations directory

Core tables:
- users: User accounts keyed by Supabase user ID (includes birthday, onboardingCompleted, holidaysJson for preferences)
- sessions: Session storage for authentication
- wishlists: User wishlists with unique share tokens
- items: Wishlist items with sustainability metadata
- purchases: Gift purchase tracking for coordination
- friendships: Friend relationships with request status (pending, accepted, rejected)
- people: Gift recipients tracked by users (name, birthday, relationship) - distinct from app friendships

### Onboarding Flow
New users see a 6-screen onboarding flow:
1. Welcome - Introduction to the app
2. How It Works - Overview of features
3. Sustainability - Explanation of eco-friendly gift insights
4. Holidays - Select holidays to receive gift reminders for
5. Add Person - Add friends/family to track birthdays
6. Completion - Summary and start using the app

Onboarding data is stored in:
- users.onboardingCompleted (boolean)
- users.onboardingCompletedAt (timestamp)
- users.holidaysJson (JSON array of holiday IDs)
- people table (gift recipients with birthdays)

### AI Integration
- **Provider**: OpenAI API (via Replit AI Integrations)
- **Purpose**: Generate sustainability insights for wishlist items
- **Fallback**: Rule-based insights when AI is unavailable

The AI feature is non-blocking; the app functions fully without AI responses. Insights are cached on items to reduce API calls.

## External Dependencies

### Third-Party Services
- **OpenAI API**: Sustainability insights generation (gpt model via Replit AI Integrations)
- **Supabase Auth**: User authentication (email/password)
- **PostgreSQL**: Primary database (DATABASE_URL environment variable)

### Environment Variables Required
- `DATABASE_URL`: PostgreSQL connection string
- `VITE_SUPABASE_URL`: Supabase project URL (used by client and server)
- `VITE_SUPABASE_ANON_KEY`: Supabase anonymous/public key (used by client and server)
- `SESSION_SECRET`: Secret for session encryption
- `OPENAI_API_KEY` or `AI_INTEGRATIONS_OPENAI_API_KEY`: OpenAI API key (for sustainability insights)
- `AI_INTEGRATIONS_OPENAI_BASE_URL`: (optional) OpenAI base URL
- `VITE_APP_URL`: (optional) Public app URL for password-reset redirect (e.g. `https://your-site.netlify.app`)
- `VITE_API_URL`: (optional) Backend URL when frontend is on another host (e.g. Netlify); leave unset when API and frontend are same origin

For deploying off Replit (GitHub, Netlify, Render), see **DEPLOYMENT.md**.

### Key NPM Dependencies
- Frontend: React, TanStack Query, wouter, react-hook-form, zod, shadcn/ui components
- Backend: Express, Drizzle ORM, @supabase/supabase-js
- Shared: Zod for validation, drizzle-zod for schema-to-validation generation