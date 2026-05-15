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

Then visit `http://localhost:3000` while the backend is running on `http://localhost:8080`.

The frontend posts to `http://localhost:8080/api/calculate` by default. To point it at a different backend URL, define `window.CALCULATOR_API_URL` before loading `app.js`.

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

## Tests

```bash
javac Calculator.java CalculatorBackend.java CalculatorBackendTest.java
java CalculatorBackendTest
```
