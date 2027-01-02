# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

This will be version 2.0.0.

### Added

- One container for the site and the API, a setup script for Google Cloud, and a deploy after each merge to `main`.
- Limits for each visitor: 10 failed logins in 15 minutes, 10 sign ups in an hour, and 300 changes in 15 minutes.
- The live connection closes after 10 quiet minutes, and opens again when a person comes back.
- GitHub Actions checks each pull request: commit messages, formatting, ESLint, Jest tests, and the build.
- Jest tests for the search, sort, and time text in the site.
- Starter data for an empty database: `backend/src/seed.js`.
- API tests that send real requests, including attacks.
- Error messages for login, sign up, and new recipes.
- A note that recipes are public.
- Search by title, tag, or cook, and filter by tag. The address keeps both.
- Recipe page: an ingredient checklist, "Everything in place". The ticks last until the tab closes.
- Page titles and descriptions for each recipe, in the HTML from the server.
- Edit and delete buttons for your own recipes. Delete asks first.
- "Made it", to show which recipes people cook, and a sort for it. A second tap takes back a like or a "Made it".
- Optional single sign-on through a reverse proxy, such as Traefik with Authelia. It is off by default. People see the display name, not the login name.
- An optional link to the original recipe, for a recipe that came from another website.
- Optional notes on a recipe, such as tips, swaps, or how to store it.
- A definition of "mise en place" in the footer, with a link to Wikipedia.
- The recipe API sends `authorName`, so a list needs one request.

### Changed

- New design for phones, tablets, and computers. It has the fonts and colors of nicledoux.dev and does not use Pico CSS.
- The recipe form has its own page, `/new`.
- The recipe form and the recipe page say "servings", not "serves".
- The login lasts after a refresh, for up to 24 hours.
- New accounts need a password of 12 characters or more, and a username of 3 to 30 characters.
- Images need an `https://` address.
- Hidden browser tabs close their live connection, so they do not keep the server running.
- The site and the API have one address. The site passes `/api` and `/socket.io` on to the API, at `API_ORIGIN`. `VITE_BACKEND_URL` and `VITE_SOCKET_HOST` are not used.
- `CORS_ORIGIN` lists other websites that can use the API. By default there are none.

### Removed

- The Dockerfile in `src`. It had the address of an old codespace.

### Fixed

- `npm run dev` works with React Router 7.
- The site stays up when the API is off and someone opens `/sitemap.xml`.
- A `$` in a recipe no longer changes the page HTML.
- Two likes at the same moment both count.
- A like no longer makes a recipe "recently updated".
- A failed "create recipe" no longer says that it succeeded.
- A missing recipe shows "Recipe not found" and returns 404.
- A recipe whose author has no account shows "a former member", not an ID.
- The web server no longer opens its own live connection to the API.

### Security

- Login, sign up, recipes, sorting, and events check the type and length of each value. This stops query injection.
- Only the Mise website can use the API from a browser.
- The database address is not in the log. It can hold the password.
- In production, the API does not start with a missing or short `JWT_SECRET`.
- Passwords use bcrypt cost 12.
- Updated packages with known security problems, including Mongoose 9, the MongoDB driver 8, bcrypt 6, and React Router 7.

## [1.0.0] - 2026-12-11

The app as built for CS618.

### Added

- Accounts, recipes, likes, and sorting.
- A popup for each new recipe.
- Pages from the server, a sitemap, and recipe view counts.

[Unreleased]: https://github.com/NicLedoux/mise/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/NicLedoux/mise/releases/tag/v1.0.0
