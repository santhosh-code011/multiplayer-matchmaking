# Multiplayer Game Matchmaking - Serverless Backend

## Tech Stack
- Frontend: React.js (Vite)
- Backend: Node.js Cloud Functions (Firebase, serverless)
- Database: Firestore (real-time NoSQL database)

## How it works
1. Player enters a nickname and clicks "Find Match"
2. This calls the `joinQueue` serverless function
3. The function checks Firestore's `queue` collection:
   - If another player is waiting, they are instantly paired into a `matches` document
   - If not, the player is added to the queue to wait
4. The React frontend listens to Firestore in real-time, so both players
   see "Match Found!" instantly without polling or a persistent server
5. `leaveQueue` lets a player cancel while waiting

## Why serverless?
No server runs continuously — functions only execute when called (join/leave
queue), and Firestore's real-time listeners handle live updates without
needing a custom WebSocket server.

## Running locally
This project runs on the Firebase Local Emulator Suite (simulates the same
serverless environment as production, no live deployment/billing needed):

1. Terminal 1: `cd server && firebase emulators:start --only functions,firestore`
2. Terminal 2: `cd client && npm run dev`
3. Open http://localhost:5173 in two browser tabs to test matchmaking