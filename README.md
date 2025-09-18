# Sophia - Interactive Quiz Platform

A real-time quiz application built with Next.js, Express, Socket.IO, and PostgreSQL.

## Features

- **Quiz Creation**: Create custom quizzes with multiple-choice questions
- **PIN-based Joining**: Participants join using unique PIN codes
- **Real-time Interaction**: Live question display and answer submissions
- **Dynamic Scoreboard**: Real-time leaderboard updates
- **Host Controls**: Start/stop quizzes, control question timing

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Backend**: Express.js, TypeScript, Socket.IO
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT tokens
- **Real-time**: Socket.IO for WebSocket communication

## Project Structure

```
/sophia
  /backend          # Express.js API server
  /frontend         # Next.js application
  /database         # Database migrations and seeds
  .env.example      # Environment variables template
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- PostgreSQL database

### Environment Setup

1. **Clone and Setup Environment**
   ```bash
   # Copy environment variables
   cp .env.example .env
   # Edit .env with your database credentials and other settings
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   
   # Set up Prisma (optional - for database integration)
   npx prisma generate
   npx prisma migrate dev
   
   # Start backend server
   npm run dev
   # Server will run on http://localhost:3001
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   
   # Start frontend development server
   npm run dev
   # Application will run on http://localhost:3000
   ```

### Development

1. **Backend Development Server**: `cd backend && npm run dev`
   - API server runs on port 3001
   - Hot reload enabled with nodemon
   - TypeScript compilation on-the-fly

2. **Frontend Development Server**: `cd frontend && npm run dev`
   - Next.js app runs on port 3000
   - Fast refresh enabled
   - Automatic compilation

3. **Database Setup** (Optional for full functionality):
   ```bash
   # Create PostgreSQL database
   createdb sophia
   
   # Run migrations
   cd backend && npx prisma migrate dev
   
   # Generate Prisma client
   npx prisma generate
   ```

### Testing the Initial Setup

1. **Test Backend API**:
   ```bash
   curl http://localhost:3001/
   # Should return: {"message":"Sophia Quiz API is running","version":"1.0.0","timestamp":"..."}
   ```

2. **Test Socket.IO Connection**:
   - Backend logs should show "🔌 Socket.IO initialized successfully"
   - Frontend can connect to ws://localhost:3001

3. **Access Frontend**:
   - Open http://localhost:3000 in your browser
   - Should see the Sophia Quiz application

## API Documentation

The backend API provides endpoints for:
- User authentication (`/api/auth`)
- Quiz management (`/api/quiz`)
- Session handling (`/api/session`)

## WebSocket Events

Real-time communication handles:
- Quiz room management
- Question broadcasting
- Answer submissions
- Scoreboard updates