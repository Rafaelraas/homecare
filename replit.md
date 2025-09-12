# HomeCare - Home Healthcare Marketplace MVP

## Overview

HomeCare is a web-based marketplace platform that connects clients seeking home healthcare services with verified healthcare professionals. The platform operates as a comprehensive ecosystem serving three main user types: clients (service requesters), professionals (service providers), and administrators (platform managers).

The application is built as a minimum viable product (MVP) focused on facilitating secure, trust-based transactions between healthcare consumers and providers in the Brazilian market. The platform emphasizes professional verification, flexible scheduling, and streamlined payment processing to address the growing demand for home healthcare services.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Full-Stack Architecture
The application follows a monolithic full-stack architecture with clear separation between client and server concerns:

**Frontend Architecture**:
- React 18 with TypeScript for type safety and modern development practices
- Vite as the build tool and development server for fast hot module replacement
- Wouter for lightweight client-side routing instead of React Router
- TanStack Query (React Query) for server state management and caching
- Radix UI primitives with shadcn/ui component system for consistent, accessible UI components
- Tailwind CSS for utility-first styling with custom design tokens

**Backend Architecture**:
- Node.js with Express.js as the web server framework
- TypeScript throughout the entire codebase for consistency and type safety
- Session-based authentication using Passport.js with local strategy
- PostgreSQL database with Drizzle ORM for type-safe database operations
- File upload handling with Multer for document management

**Database Design**:
- PostgreSQL as the primary database with connection pooling via Neon serverless
- Drizzle ORM providing type-safe database queries and migrations
- Schema includes users, professionals, service requests, reviews, and availability tables
- Enum types for user roles, professional categories, verification status, service status, and payment status
- Session storage table for authentication state persistence

**Authentication & Authorization**:
- Passport.js with local strategy for username/password authentication
- Session-based authentication with PostgreSQL session store
- Role-based access control with three distinct user roles: client, professional, and admin
- Middleware functions for protecting routes based on authentication and role requirements

**State Management Strategy**:
- TanStack Query for server state, caching, and background updates
- React Context for authentication state and user session management
- Local component state for UI interactions and form handling
- Form state managed with React Hook Form and Zod for validation

### Core Business Logic

**User Journey Architecture**:
- Multi-role authentication system supporting clients, professionals, and administrators
- Professional verification workflow with document upload and admin approval processes
- Service request lifecycle from creation through completion with status tracking
- Review and rating system for post-service feedback

**Marketplace Functionality**:
- Professional search and filtering by category and location
- Real-time availability management for professionals
- Booking system with date/time selection and hour limits (maximum 8 hours per day per professional)
- Service request matching between clients and professionals

**Payment Integration**:
- Stripe payment gateway integration with support for credit cards and PIX (Brazilian instant payment)
- Split payment architecture to handle platform fees and professional payouts
- Payment status tracking throughout the transaction lifecycle

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, ReactDOM, React Hook Form for form management
- **Build Tools**: Vite for development and building, TypeScript for type checking
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management

### UI and Styling
- **Component Library**: Radix UI primitives for accessible components
- **Design System**: shadcn/ui components built on top of Radix
- **Styling**: Tailwind CSS for utility-first styling
- **Icons**: Lucide React for consistent iconography

### Backend Infrastructure
- **Web Server**: Express.js with TypeScript
- **Authentication**: Passport.js with passport-local strategy
- **Session Management**: express-session with connect-pg-simple for PostgreSQL session storage
- **File Uploads**: Multer for handling multipart form data and file uploads

### Database and ORM
- **Database**: PostgreSQL via Neon serverless hosting
- **ORM**: Drizzle ORM for type-safe database operations
- **Connection**: @neondatabase/serverless for WebSocket-based connections
- **Migrations**: Drizzle Kit for database schema management

### Payment Processing
- **Payment Gateway**: Stripe for payment processing
- **Stripe Integration**: @stripe/stripe-js and @stripe/react-stripe-js for frontend payment components
- **Payment Methods**: Support for credit cards and PIX (Brazilian instant payment system)

### Development and Deployment
- **Development**: tsx for TypeScript execution, Replit-specific plugins for development environment
- **Security**: bcrypt equivalent (scrypt) for password hashing, session security
- **Validation**: Zod for runtime type validation and schema definition
- **Utility**: Various utility libraries for date handling, class management, and development tools

The architecture is designed for scalability and maintainability, with clear separation of concerns and modern development practices throughout the stack.