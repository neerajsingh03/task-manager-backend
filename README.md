# Task Management System API

A RESTful API for task management with authentication, RBAC, and real-time updates.

## Tech Stack

- Node.js & Express.js
- MongoDB & Mongoose
- JWT Authentication
- Socket.io (Real-time)
- Redis (Caching)
- Swagger (API Docs)

## Setup & Installation

### 1. Clone Repository

```bash
git clone https://github.com/neerajsingh03/task-manager-backend.git
cd task-manager-backend
2. Install Dependencies
Bash

npm install
3. Environment Variables
Create .env file:

env

PORT=7777
MONGO_URI=mongodb://localhost:27017/task-manager
JWT_SECRET=jksdhfdjkd8734975jkdsjkds8394389
REDIS_URL=redis://localhost:6379
4. Run Application
Bash

# Development
npm run dev

