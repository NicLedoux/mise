# Mise

A recipe sharing app. The name comes from _mise en place_, "everything in place": you get your ingredients ready before you cook.

Each recipe has an ingredient checklist and numbered steps, with buttons that are big enough for messy hands. When someone shares a new recipe, everyone on the site sees it right away.

- Search by recipe, tag, or cook
- Sign up, then add, edit, and delete your own recipes
- Like a recipe, or mark it "Made it"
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

Tests: `npm test` in the main folder for the site, and in `backend` for the API.

### Checks

GitHub Actions runs these on each pull request. Husky runs the first two when you commit.

- commitlint: messages follow [Conventional Commits](https://www.conventionalcommits.org/), such as `feat: add a sort for recipes`
- Prettier and ESLint
- Jest
- The production build, and the container with an empty database

### Put it online

The public copy runs on Google Cloud Run, with the database on MongoDB Atlas. [`start.js`](start.js) runs the site and the API in one container, so there is one thing to deploy.

- [`deploy/google-setup.sh`](deploy/google-setup.sh) sets up Google Cloud, one time.
- After that, each merge to `main` goes online when its checks pass. GitHub signs in to Google without a stored key.
- Run one copy only. The login limits and the new-recipe alerts are kept in memory.

### Single sign-on

By default, Mise has its own accounts. A reverse proxy, such as Traefik with Authelia, can do the login instead. Everyone can still browse without a login.

1. Set `SSO_SECRET` (32 characters or more) and `SSO_NAME` for the API.
2. In the proxy, protect only `/api/v1/user/sso`. For that address, send the username in `Remote-User`, the secret in `X-Mise-Key`, and, if you have one, a display name in `Remote-Name`. The proxy must set or remove all three, so that a visitor cannot send their own.

With a display name, everyone sees that, and the username stays private. Without one, they see the username. Mise trusts both only with the right secret. Then nobody can use or make a Mise password.
