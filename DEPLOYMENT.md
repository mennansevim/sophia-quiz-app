# Sophia Quiz Platform - Deployment Guide

## 🚀 Deployment Options

### 1. Local Development Setup

```bash
# Clone the repository
git clone https://github.com/mennansevim/sophia-quiz-app.git
cd sophia-quiz-app

# Setup environment variables
cp .env.example .env
# Edit .env with your configuration

# Install backend dependencies
cd backend
npm install
npx prisma generate
npx prisma migrate dev

# Install frontend dependencies  
cd ../frontend
npm install

# Start development servers
cd ../backend && PORT=3001 npm run dev &
cd ../frontend && npm run dev &
```

### 2. Production Deployment

#### Option A: Traditional VPS/Server
```bash
# On your server
git clone https://github.com/mennansevim/sophia-quiz-app.git
cd sophia-quiz-app

# Setup environment
cp .env.example .env
# Configure production environment variables

# Build and start
cd backend && npm install && npm run build
cd ../frontend && npm install && npm run build

# Use PM2 for process management
npm install -g pm2
pm2 start ecosystem.config.js
```

#### Option B: Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose up --build -d
```

#### Option C: Vercel + Railway/Heroku
- **Frontend**: Deploy to Vercel
- **Backend**: Deploy to Railway or Heroku
- **Database**: Use managed PostgreSQL (Supabase, Railway, etc.)

### 3. Environment Variables

Create `.env` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/sophia_quiz"

# JWT
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_EXPIRES_IN="24h"

# Server
PORT=3001
NODE_ENV=production
FRONTEND_URL="https://your-frontend-domain.com"

# Socket.IO
SOCKET_CORS_ORIGIN="https://your-frontend-domain.com"
```

### 4. Database Setup

```bash
# For production database
npx prisma migrate deploy
npx prisma generate
```

### 5. Performance Considerations

- Use Redis for Socket.IO scaling in production
- Enable database connection pooling
- Configure proper CORS origins
- Use HTTPS in production
- Set up monitoring and logging

### 6. Monitoring

- Health check endpoint: `GET /api/health`
- WebSocket connection status
- Database connection monitoring
- Error logging and alerting

## 🔧 Troubleshooting

### Common Issues
1. **Port conflicts**: Ensure ports 3000 and 3001 are available
2. **Database connection**: Verify DATABASE_URL format
3. **CORS errors**: Check FRONTEND_URL in backend environment
4. **Socket.IO issues**: Ensure both HTTP and WebSocket work through firewall

### Debug Commands
```bash
# Check backend health
curl http://localhost:3001/

# Test database connection
cd backend && npx prisma studio

# View logs
pm2 logs sophia-backend
pm2 logs sophia-frontend
```