# Lost & Found

A full-stack Lost & Found application built with React + Vite, Express, MongoDB and JWT authentication.

## Features
- Register and login with JWT
- Report lost items
- Report found items
- Search lost/found reports
- Lost-item ownership verification with up to 3 attempts
- Responsive frontend
- Protected reporting and claiming actions
- MongoDB persistence
- API health endpoint

## Run locally

### 1. Start MongoDB
Make sure MongoDB is running locally. Default:
`mongodb://127.0.0.1:27017/lostandfoundDB`

### 2. Backend
```bash
cd backend
npm install
npm run dev
```
API: `http://localhost:5000`

### 3. Frontend
In another terminal:
```bash
cd frontend
npm install
npm run dev
```

### Configuration
Create `frontend/.env` if you need a different API:
```env
VITE_API_URL=http://localhost:5000/api
```

Backend uses `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/lostandfoundDB
JWT_SECRET=change-this-in-production
```

## End-to-end flow
1. Register and log in.
2. Report a lost item with a private verification question/answer.
3. Search Lost Items.
4. Use another account to select "I think this is mine".
5. Answer the verification question.
6. A correct answer verifies ownership.

Found reports can be searched from Found Items.

### Recent changes
- Lost and found reports can upload image files directly (max 5 MB).
- Found-item reporters create a private ownership question and answer.
- Claimants answer the finder's private question to prove they are the authorized owner.
- Verification answers are never returned by public item-list APIs.

## Backend environment

Before starting the backend, create `backend/.env` from `backend/.env.example` and set `MONGO_URI` to your MongoDB connection string. The backend requires MongoDB to be running/reachable.

