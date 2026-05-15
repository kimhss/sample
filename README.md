# Java Calculator

A simple Java calculator with a command-line interface, a dependency-free HTTP backend API, and a static frontend for browser-based calculations.

## Features

- Addition (`+`)
- Subtraction (`-`)
- Multiplication (`*`)
- Division (`/`)
- Clear input validation errors
- Explicit division-by-zero handling
- CORS headers for local frontend development
- Static HTML/CSS/JavaScript calculator frontend with loading and error states

## Command-line calculator

```bash
javac Calculator.java
java Calculator
```

## Frontend

Open `index.html` in a browser, or serve this directory with any static file server:

```bash
python3 -m http.server 3000
```

Then visit `http://localhost:3000` while the board backend is running on `http://localhost:8081`.

The frontend calls `http://localhost:8081/api/posts` by default and supports listing, viewing, creating, editing, and deleting board posts with loading and error states. To point it at a different board backend URL, define `window.BOARD_API_URL` before loading `app.js`.

## Backend API

### Run server

```bash
javac Calculator.java CalculatorBackend.java
java CalculatorBackend 8080
```

If no port is provided, the server uses `8080`.

### Health check

```http
GET /health
```

Response:

```json
{"status":"ok"}
```

### Calculate

```http
POST /api/calculate
Content-Type: application/json
```

Request body:

```json
{
  "left": 10,
  "operator": "+",
  "right": 5
}
```

Fields:

- `left`: required finite number
- `operator`: required string, one of `+`, `-`, `*`, `/`
- `right`: required finite number

Success response (`200`):

```json
{
  "success": true,
  "result": 15
}
```

Error response (`400` for validation/calculation errors):

```json
{
  "success": false,
  "error": {
    "code": "DIVISION_BY_ZERO",
    "message": "Cannot divide by zero."
  }
}
```

Error codes:

- `INVALID_JSON`: request body is empty or not a supported JSON object
- `INVALID_INPUT`: `left` or `right` is missing, non-numeric, or non-finite
- `INVALID_OPERATOR`: `operator` is missing or not one of `+`, `-`, `*`, `/`
- `DIVISION_BY_ZERO`: division was requested with `right` equal to `0`
- `METHOD_NOT_ALLOWED`: endpoint was called with a method other than `POST` or `OPTIONS`

### Example curl calls

```bash
curl -s -X POST http://localhost:8080/api/calculate \
  -H 'Content-Type: application/json' \
  -d '{"left":10,"operator":"/","right":2}'
```

```bash
curl -s -X POST http://localhost:8080/api/calculate \
  -H 'Content-Type: application/json' \
  -d '{"left":10,"operator":"/","right":0}'
```

## Board Backend API

A dependency-free in-memory bulletin-board backend is included for frontend integration. Data is stored in memory and resets when the Java process stops.

### Run board server

```bash
javac BoardBackend.java
java BoardBackend 8081
```

If no port is provided, the server uses `8081`.

### Common response format

Success responses use:

```json
{
  "success": true,
  "data": {}
}
```

List responses also include `count`. Error responses use:

```json
{
  "success": false,
  "error": {
    "code": "INVALID_TITLE",
    "message": "title is required and must be 1-100 characters."
  }
}
```

CORS is enabled for `GET, POST, PUT, DELETE, OPTIONS` with the `Content-Type` header.

### List posts

```http
GET /api/posts
```

Response (`200`):

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Hello",
      "content": "First post",
      "author": "Kim",
      "createdAt": "2026-05-15T05:00:00Z",
      "updatedAt": "2026-05-15T05:00:00Z"
    }
  ],
  "count": 1
}
```

### Get post detail

```http
GET /api/posts/{id}
```

Success response (`200`) returns one post in `data`. Missing posts return `404` with `POST_NOT_FOUND`.

### Create post

```http
POST /api/posts
Content-Type: application/json
```

Request body:

```json
{
  "title": "Hello",
  "content": "First post",
  "author": "Kim"
}
```

Fields:

- `title`: required string, 1-100 characters
- `content`: required string, 1-5000 characters
- `author`: optional string, 1-50 characters; defaults to `anonymous`

Success response (`201`) returns the created post in `data`.

### Update post

```http
PUT /api/posts/{id}
Content-Type: application/json
```

Request body uses the same fields as create. Success response (`200`) returns the updated post in `data`. Missing posts return `404` with `POST_NOT_FOUND`.

### Delete post

```http
DELETE /api/posts/{id}
```

Success response (`200`):

```json
{
  "success": true,
  "data": {
    "id": 1,
    "deleted": true
  }
}
```

### Board error codes

- `INVALID_JSON`: request body is empty or not a supported JSON object
- `INVALID_TITLE`: `title` is missing, blank, or longer than 100 characters
- `INVALID_CONTENT`: `content` is missing, blank, or longer than 5000 characters
- `INVALID_AUTHOR`: `author` is blank or longer than 50 characters when provided
- `POST_NOT_FOUND`: requested post ID does not exist
- `NOT_FOUND`: endpoint path is unknown
- `METHOD_NOT_ALLOWED`: endpoint was called with an unsupported HTTP method

### Board example curl calls

```bash
curl -s -X POST http://localhost:8081/api/posts \
  -H 'Content-Type: application/json' \
  -d '{"title":"Hello","content":"First post","author":"Kim"}'
```

```bash
curl -s http://localhost:8081/api/posts
curl -s http://localhost:8081/api/posts/1
```

```bash
curl -s -X PUT http://localhost:8081/api/posts/1 \
  -H 'Content-Type: application/json' \
  -d '{"title":"Updated","content":"Changed content","author":"Kim"}'
```

```bash
curl -s -X DELETE http://localhost:8081/api/posts/1
```

## Tests

```bash
javac Calculator.java CalculatorBackend.java CalculatorBackendTest.java
java CalculatorBackendTest

javac BoardBackend.java BoardBackendTest.java
java BoardBackendTest
```
