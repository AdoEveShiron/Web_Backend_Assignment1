# Assignment 1 - Songs API (Node.js, no frameworks)

- **Full name:** Dinmukhammed Dauletkhan
- **Group:** SE-2538
- **Student ID:** 254477 (last digit **7**)
- **Variant:** 7 - Songs, `/api/songs`, filter by `artist`

## Install and run

Requires Node.js 22 or newer. There are no runtime dependencies.

```bash
npm install
npm start
npm run dev
```

## Song fields

| Field | Rule |
|---|---|
| title | string, non-empty, required |
| artist | string, non-empty, required |
| genre | string, non-empty |
| durationSec | integer > 0 |

`id`, `createdAt`, `updatedAt` are set by the server; values sent by the client are ignored.

## Endpoints

| Method | Path | Success | Errors | Example |
|---|---|---|---|---|
| GET | `/` | 200 | - | `curl http://localhost:3000/` |
| GET | `/api/songs` | 200 | - | `curl "http://localhost:3000/api/songs?artist=adele"` |
| GET | `/api/songs/:id` | 200 | 404 | `curl http://localhost:3000/api/songs/<id>` |
| POST | `/api/songs` | 201 + Location | 400 | `curl -X POST http://localhost:3000/api/songs -H "Content-Type: application/json" -d '{"title":"Song","artist":"Me","genre":"Pop","durationSec":180}'` |
| PUT | `/api/songs/:id` | 200 | 400, 404 | `curl -X PUT http://localhost:3000/api/songs/<id> -H "Content-Type: application/json" -d '{"title":"A","artist":"B","genre":"Rock","durationSec":200}'` |
| PATCH | `/api/songs/:id` | 200 | 400, 404 | `curl -X PATCH http://localhost:3000/api/songs/<id> -H "Content-Type: application/json" -d '{"genre":"Jazz"}'` |
| DELETE | `/api/songs/:id` | 204 | 404 | `curl -X DELETE http://localhost:3000/api/songs/<id>` |

Unknown paths return 404; a known path with an unsupported method returns 405 with an `Allow` header.

## Project structure

- `src/server.js` - HTTP server, logger, top-level error handling
- `src/router.js` - matches method + path (with `:id`) to a handler
- `src/handlers.js` - one function per endpoint
- `src/storage.js` - `readAll()` / `writeAll()` with `fs/promises`
- `src/validate.js` - validation rules
- `src/utils.js` - `sendJson()`, `parseBody()`, `HttpError`
- `src/config.js` - port, paths, student info

## AI usage statement

AI tools were used only as an assistant. I used an AI assistant (Claude by Anthropic) to review my project against the assignment requirements, to find and fix errors in my code (for example, handling of a malformed URL in the router), and to help word this README. The project structure, the implementation and the design decisions are my own, and I tested the API myself and can explain every part of the code.
