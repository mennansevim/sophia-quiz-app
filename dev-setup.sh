#!/bin/bash

# CommenCIX Quiz Development Setup Script

echo "🚀 CommenCIX Quiz - Development Setup"
echo "=================================="

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo "📋 Checking prerequisites..."

if ! command_exists node; then
    echo "❌ Node.js is not installed. Please install Node.js v18 or higher."
    exit 1
fi

if ! command_exists npm; then
    echo "❌ npm is not installed. Please install npm."
    exit 1
fi

echo "✅ Node.js and npm are installed"

# Setup environment
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "✅ .env file created. Please update it with your configuration."
else
    echo "✅ .env file already exists"
fi

# Backend setup
echo "🔧 Setting up backend..."
cd backend

if [ ! -d node_modules ]; then
    echo "📦 Installing backend dependencies..."
    npm install
else
    echo "✅ Backend dependencies already installed"
fi

echo "🚀 Starting backend server..."
echo "Backend will run on http://localhost:3001"
echo "Press Ctrl+C to stop the backend server"
echo ""

# Start backend in development mode
PORT=3001 npm run dev