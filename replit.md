# Hexaware Seat Management System

## Overview

This is a full-stack seat management application designed for Hexaware's Chennai campus to optimize workspace utilization. The system enables real-time seat booking, occupancy tracking through IoT sensors, and provides analytics for space optimization. Built with a modern React frontend and Express backend, the application targets efficient management of 2500+ daily employee seat allocations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build Tools**
- React 18+ with TypeScript for type-safe UI development
- Vite as the build tool and development server for fast hot module replacement
- Wouter for lightweight client-side routing instead of React Router

**UI Component Strategy**
- shadcn/ui component library (New York style variant) for consistent, accessible components
- Radix UI primitives for headless, accessible component foundations
- Tailwind CSS for utility-first styling with CSS variables for theming
- Custom design system with light/dark mode support using HSL color tokens

**State Management**
- TanStack Query (React Query) for server state management and caching
- Custom hooks pattern for auth state (`useAuth`) and toast notifications
- React Hook Form with Zod validation for form handling

**Real-time Updates**
- WebSocket client implementation for live seat status updates
- Custom event system for cross-component communication (seat selection, status changes)
- Auto-reconnection logic for WebSocket resilience

### Backend Architecture

**Server Framework**
- Express.js with TypeScript running on Node.js
- ESM (ES Modules) format throughout the codebase
- Structured routing with separation of concerns (routes, storage, db layers)

**Authentication & Session Management**
- Replit Auth integration using OpenID Connect (OIDC)
- Passport.js strategy for authentication flow
- PostgreSQL-backed session store using connect-pg-simple
- Session-based authentication with HTTP-only cookies for security

**API Design**
- RESTful API endpoints organized by resource (seats, bookings, feedback, analytics, activity)
- Consistent error handling middleware
- Request/response logging with performance metrics
- Zod schema validation for request payloads

**WebSocket Architecture**
- WebSocket server for real-time bidirectional communication
- Event-driven updates for seat status changes
- Sensor data simulation capabilities for IoT integration testing

### Data Storage

**Database**
- PostgreSQL as primary database via Neon serverless platform
- Drizzle ORM for type-safe database queries and schema management
- Connection pooling using @neondatabase/serverless with WebSocket support

**Schema Design**
- **users**: Authentication and profile data (required for Replit Auth)
- **sessions**: Session persistence (required for Replit Auth)
- **seats**: Seat inventory with zone, floor, status, and amenities metadata
- **bookings**: User seat reservations with date, time slots, and status tracking
- **feedback**: User feedback collection with categories and ratings
- **sensorData**: IoT occupancy data with timestamps
- **activityLog**: Audit trail for seat-related actions

**Data Relationships**
- Users have many bookings and feedback entries
- Seats have many bookings and sensor data points
- Bookings linked to both users and seats for complete allocation tracking

### External Dependencies

**Authentication Service**
- Replit Auth (OIDC provider) for user authentication
- Custom OIDC configuration with automatic discovery
- Session management tied to PostgreSQL for persistence

**Database Service**
- Neon PostgreSQL serverless database
- WebSocket-enabled connections for serverless environments
- Environment-based connection string configuration

**UI Libraries & Tools**
- Radix UI component primitives (20+ components imported)
- Lucide React for iconography
- date-fns for date manipulation and formatting
- class-variance-authority (CVA) for component variant management
- cmdk for command palette functionality

**Development Tools**
- Drizzle Kit for database migrations and schema management
- ESBuild for production server bundling
- tsx for TypeScript execution in development
- Replit-specific plugins (cartographer, runtime error modal) for development environment

**Design System**
- Tailwind CSS with PostCSS for processing
- Custom CSS variables for theming
- Inter font family from Google Fonts

**Key Integrations**
- Chart visualization capabilities (prepared for Chart.js or Recharts integration)
- IoT sensor simulation framework for testing occupancy tracking
- Memoization utilities for performance optimization