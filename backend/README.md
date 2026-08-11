# Lost and Found Backend

This is a Node.js backend for a lost-and-found app with user registration, login, lost item reporting, found item reporting, location search, and claim verification.

## What to download

- Visual Studio Code
- Node.js (LTS)
- MongoDB Community Server, or use MongoDB Atlas for a hosted database
- Optional: Git

## Setup steps

1. Open VS Code and open the `FRONTEND` folder.
2. Open a terminal in VS Code.
3. Navigate to the backend folder:

   ```bash
   cd backend
   ```

4. Install dependencies:

   ```bash
   npm install
   ```

5. Copy `.env.example` to `.env` and update values:

   ```bash
   copy .env.example .env
   ```

6. Start MongoDB:
   - If using local MongoDB, ensure the service is running.
   - If using MongoDB Atlas, replace `MONGODB_URI` in `.env` with your connection string.

7. Start the backend server:

   ```bash
   npm run dev
   ```

8. The server runs by default at `http://localhost:5000`.

## API endpoints

- `POST /api/auth/register` - register user
- `POST /api/auth/login` - login user
- `POST /api/items/lost` - add lost item (protected)
- `GET /api/items/lost?location=...` - search lost items by location
- `POST /api/items/found` - add found item (protected)
- `GET /api/items/found?location=...` - search found items by location
- `POST /api/claims` - submit a claim verification (protected)

## Notes

- Images are stored as URLs (`imageUrl`) in this backend. For file uploads, add storage support later.
- This backend uses JWT authentication and MongoDB via Mongoose.
