# 🚀 Quick Start Guide

## Prerequisites
- Node.js 18+ and npm 8+
- MongoDB (local or Atlas)

## One-Command Setup

### Option 1: Install Everything & Start Development
```bash
npm run setup
npm run dev
```

### Option 2: Step by Step

1. **Install all dependencies**
   ```bash
   npm run install:all
   ```

2. **Setup environment variables**
   
   Backend (create `backend/.env`):
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/bnpl-app
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRE=7d
   RAZORPAY_KEY_ID=your-razorpay-key-id
   RAZORPAY_KEY_SECRET=your-razorpay-key-secret
   FRONTEND_URL=http://localhost:3000
   ```
   
   Frontend (create `frontend/.env`):
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_RAZORPAY_KEY_ID=your-razorpay-key-id
   ```

3. **Start development servers**
   ```bash
   npm run dev
   ```

## Access Points
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/health

## Development Commands
- `npm run dev:frontend` - Start only frontend
- `npm run dev:backend` - Start only backend  
- `npm run build` - Build for production
- `npm run start` - Start production servers

## Troubleshooting

### "package.json not found" Error
You're in the wrong directory! Make sure you're in the project root:
```bash
cd C:\Users\moses\CascadeProjects\windsurf-project-3
```

### Port Already in Use
Kill processes on ports 3000 and 5000:
```bash
# Windows
netstat -ano | findstr :3000
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or use different ports in .env files
```

### MongoDB Connection Issues
- Ensure MongoDB is running locally
- Or use MongoDB Atlas and update the connection string
- Check firewall settings

### Module Installation Issues
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules frontend/node_modules backend/node_modules
npm run install:all
```

## Project Structure
```
windsurf-project-3/
├── frontend/     # React app (port 3000)
├── backend/      # Node.js API (port 5000)
├── package.json  # Root scripts
└── README.md     # Full documentation
```

Happy coding! 🎉
