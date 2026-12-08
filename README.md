# Module 6 Songs API

Use Node 24 or newer. Copy `.env.example` to `.env` and set `MONGODB_URI` to the Atlas connection string for the tutorial database. Run `npm ci` and `npm start`. The local port is 3001.

Deploy as a Free Render web service with build command `npm ci` and start command `npm start`. Set `MONGODB_URI` in Render and set `FRONTEND_ORIGINS` to the GitHub Pages origin, such as `https://djtorres90.github.io`. Render supplies its own `PORT`.

The API supports GET and POST at `/api/songs`, and GET, PATCH, and DELETE at `/api/songs/:id`.
