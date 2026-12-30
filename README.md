# Mise

A recipe sharing app. The name comes from _mise en place_, "everything in place": you get your ingredients ready before you cook.

Each recipe has an ingredient checklist and numbered steps, with buttons that are big enough for messy hands. When someone shares a new recipe, everyone on the site sees it right away.

- Search by recipe, tag, or cook
- Sign up, post recipes, and like them
- Pages come from the server ready to read, on phones, tablets, and computers

**Built with:** MongoDB, Express, React, Node.js, and Socket.IO

## Versions

| Version                                                      | What it is                                                               |
| ------------------------------------------------------------ | ------------------------------------------------------------------------ |
| 2.0 (this code)                                              | A new design, safer logins and data, and current packages                |
| [1.0](https://github.com/NicLedoux/mise/releases/tag/v1.0.0) | The app as I built it for CS618, in my Master's at Ball State University |

1.0 stays as a record of the coursework. Do not put it online: it has security problems that 2.0 fixes. [CHANGELOG.md](CHANGELOG.md) lists the changes.

## Run it

You need Node.js and a MongoDB database.

1. Copy `backend/.env.template` to `backend/.env` and fill it in.
2. Start the API: `cd backend && npm install && npm run dev`
3. In a second terminal, start the site from the main folder: `npm install && npm run dev`
4. Open `http://localhost:5173`.

The site passes `/api` and `/socket.io` on to the API, so browsers need only one address. If the API is not at `http://localhost:3001`, set `API_ORIGIN` for the site.

To fill an empty database: `cd backend && SEED_USERNAME=... SEED_PASSWORD=... npm run seed`

Tests: `cd backend && npm test`
