# HR Access Simulator

Node.js + Express app with a small frontend to simulate employee access to rooms with rules and cooldowns. Optional MySQL logging.

## Run (no DB)
1. `npm install`
2. `npm run dev`
3. Open `http://localhost:3000` and click "Load Sample" then "Simulate Access".

## MySQL (optional)
1. Create DB/schema:
   ```sql
   SOURCE sql/schema.sql;
   ```
2. Copy `.env.example` to `.env`, set `DB_ENABLED=true` and connection details.
3. Restart the app. Access decisions will be inserted into `access_logs`.

## API
- `POST /api/simulate` accepts the employees JSON array and returns decisions.
- `GET /api/rules` returns static room rules.
- `GET /api/logs` returns last 200 decisions when DB enabled.

## Project scripts
- `npm run dev` start with nodemon
- `npm start` start server

## Branching
- `main`: only README in root per instructions
- `dev`: application code
