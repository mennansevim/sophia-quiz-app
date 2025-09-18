# Sophia - Interactive Quiz Platform

# 🎯 Sophia - Interactive Quiz Platform

[![CI/CD Pipeline](https://github.com/mennansevim/sophia-quiz-app/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/mennansevim/sophia-quiz-app/actions/workflows/ci-cd.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-010101?logo=socket.io&logoColor=white)](https://socket.io/)

A modern, real-time quiz platform inspired by Kahoot, built with cutting-edge web technologies. Create engaging quizzes, host live sessions, and enjoy competitive learning with dynamic leaderboards and colorful interactions.

![Demo](https://via.placeholder.com/800x400/6366f1/white?text=Sophia+Quiz+Platform+Demo)

## ✨ Features

### 🎮 Interactive Real-time Gameplay
- 📍 **PIN-based session joining** for easy access
- 📡 **Live question broadcasting** with synchronized timers
- 🎨 **Colorful answer options** (Red, Blue, Yellow, Green) for quick selection
- ⏱️ **Dynamic countdown animations** with color-coded urgency
- 🎉 **Instant feedback** with celebration animations

### 📊 Smart Scoring & Leaderboards
- ⚡ **Time-based scoring system** (accuracy + speed bonus)
- 📈 **Live rankings** displayed after each answer
- 🏆 **Final leaderboard** with medals (🥇🥈🥉) and positions
- 🛡️ **Server-side authoritative scoring** for accuracy

### 🎨 Modern User Experience
- 📱 **Mobile-responsive design** with Tailwind CSS
- ✨ **Engaging animations** and hover effects
- 🎮 **Intuitive host controls** for quiz management
- 👥 **Real-time participant count** and status updates

### 🔧 Developer-Friendly Architecture
- 📜 **Full TypeScript implementation**
- ⚡ **Next.js 14** with App Router
- 🔄 **Socket.IO** for real-time communication
- �� **PostgreSQL** with Prisma ORM
- 🐳 **Docker containerization** ready
- 🚀 **CI/CD pipeline** with GitHub Actions

## 🚀 Quick Start

### Option 1: Docker (Recommended)
```bash
git clone https://github.com/mennansevim/sophia-quiz-app.git
cd sophia-quiz-app
cp .env.example .env
# Edit .env with your configuration
docker-compose up --build
```

### Option 2: Manual Setup
```bash
# Clone repository
git clone https://github.com/mennansevim/sophia-quiz-app.git
cd sophia-quiz-app

# Backend setup
cd backend
npm install
npx prisma generate
npx prisma migrate dev
PORT=3001 npm run dev

# Frontend setup (new terminal)
cd ../frontend
npm install
npm run dev
```

🌐 **Access the app**: http://localhost:3000
🚑 **API Health**: http://localhost:3001

## 📋 How to Play

### As a Host 🎤
1. **Create Quiz**: Build your quiz with multiple-choice questions
2. **Start Session**: Get a unique 6-digit PIN
3. **Share PIN**: Let participants join using the PIN
4. **Control Flow**: Start quiz and navigate through questions
5. **View Results**: See live leaderboard and final rankings

### As a Participant 🎮
1. **Join**: Enter the PIN and your name
2. **Wait**: See other participants joining
3. **Play**: Answer questions quickly for bonus points
4. **Compete**: Watch your rank on the live leaderboard
5. **Celebrate**: See final results with your position

## 📊 Scoring System

- **Base Points**: 500 points for correct answers
- **Speed Bonus**: Up to 500 additional points based on response time
- **Formula**: `Points = 500 + (500 × TimeBonus)`
- **TimeBonus**: `(TimeRemaining / TotalTime)` for correct answers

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