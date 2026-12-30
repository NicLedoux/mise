# RECIPE SHARING APP

### A Full-stack MERN web app for recipes

This repo is where I house my full-stack recipe sharing app developed while pursuing a post-graduate degree at Ball State Univeristy.
The app uses the following:

- MERN Stack using: - MongoDB - Express.js - React - Node.js
  The web app includes the following features:
- Users can login and post/manage their own recipes
- Users can 'Like' recipes
- Users can sort recipes by popularity

## Run it

1. Copy `backend/.env.template` to `backend/.env` and fill it in. `CORS_ORIGIN` must be the address where you open the site. In a codespace, that is the forwarded address of port 5173.
2. Start the API: `cd backend && npm install && npm run dev`
3. Start the site from the main folder, with `PORT`, `VITE_BACKEND_URL` (ends in `/api/v1`), and `VITE_SOCKET_HOST` set: `npm install && npm run dev`
4. To fill an empty database: `cd backend && SEED_USERNAME=... SEED_PASSWORD=... npm run seed`

Tests: `cd backend && npm test`

## This is a Work in Progress Repo
