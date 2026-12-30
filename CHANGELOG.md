# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Starter data for an empty database: `backend/src/seed.js`.
- API tests that send real requests, including attacks.
- Error messages for login, sign up, and new recipes.
- A note that recipes are public.

### Changed

- New accounts need a password of 12 characters or more, and a username of 3 to 30 characters.
- Images need an `https://` address.
- Hidden browser tabs close their live connection, so they do not keep the server running.
- `CORS_ORIGIN` sets which website can use the API. The default is `http://localhost:5173`.

### Fixed

- A `$` in a recipe no longer changes the page HTML.
- Two likes at the same moment both count.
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
