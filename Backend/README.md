# User & Captain Routes Documentation

## User Endpoints

### /register Endpoint

`POST /register`

#### Description
Registers a new user in the system. This endpoint validates the input, hashes the password, creates a user, and returns an authentication token along with the user data.

#### Request Body
The request body must be a JSON object with the following structure:

```
{
  "fullname": {
    "firstname": "string (min 3 chars, required)",
    "lastname": "string (min 3 chars, optional)"
  },
  "email": "string (valid email, required)",
  "password": "string (min 6 chars, required)"
}
```

##### Example
```
{
  "fullname": {
    "firstname": "John",
    "lastname": "Doe"
  },
  "email": "john.doe@example.com",
  "password": "securePassword123"
}
```

#### Responses

- **200 OK**
  - User registered successfully. Returns a JSON object with the authentication token and user data.
  - Example:
    ```json
    {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "_id": "60f7c2b5e1d2c8001c8e4b2a",
        "fullname": { "firstname": "John", "lastname": "Doe" },
        "email": "john.doe@example.com"
      }
    }
    ```

- **400 Bad Request**
  - Validation failed. Returns a JSON object with error details.
  - Example:
    ```json
    {
      "errros": [
        { "msg": "First name must be atleast 3 characters long", "param": "fullname.firstname", "location": "body", "value": "Jo" }
      ]
    }
    ```

---

### /login Endpoint

`POST /login`

#### Description
Authenticates a user with email and password. Returns a JWT token and user data if credentials are valid.

#### Request Body
The request body must be a JSON object with the following structure:

```
{
  "email": "string (valid email, required)",
  "password": "string (min 6 chars, required)"
}
```

##### Example
```
{
  "email": "john.doe@example.com",
  "password": "securePassword123"
}
```

#### Responses
- **200 OK**
  - Login successful. Returns a JSON object with the authentication token and user data.
  - Example:
    ```json
    {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "_id": "60f7c2b5e1d2c8001c8e4b2a",
        "fullname": { "firstname": "John", "lastname": "Doe" },
        "email": "john.doe@example.com"
      }
    }
    ```
- **400 Bad Request**
  - Validation failed or password is incorrect. Example:
    ```json
    {
      "message": "Invalid email or password"
    }
    ```
- **401 Unauthorized**
  - Email not found. Example:
    ```json
    {
      "message": "Inavlid email or password"
    }
    ```

---

### /profile Endpoint

`GET /profile`

#### Description
Returns the authenticated user's profile information. Requires a valid JWT token (sent via cookie or Authorization header).

#### Headers
- `Authorization: Bearer <token>` (if not using cookies)

#### Responses
- **200 OK**
  - Returns the user's profile data.
  - Example:
    ```json
    {
      "user": {
        "_id": "60f7c2b5e1d2c8001c8e4b2a",
        "fullname": { "firstname": "John", "lastname": "Doe" },
        "email": "john.doe@example.com"
      }
    }
    ```
- **404 Not Found**
  - User not found. Example:
    ```json
    {
      "message": "User not found"
    }
    ```
- **401 Unauthorized**
  - Missing or invalid token.

---

### /logout Endpoint

`GET /logout`

#### Description
Logs out the authenticated user by clearing the authentication token (cookie) and blacklisting the token. Requires a valid JWT token.

#### Headers
- `Authorization: Bearer <token>` (if not using cookies)

#### Responses
- **200 OK**
  - Logout successful. Example:
    ```json
    {
      "message": "Logged out successfully"
    }
    ```
- **401 Unauthorized**
  - Token missing, invalid, or already blacklisted. Example:
    ```json
    {
      "message": "Authentication token is missing"
    }
    ```
    or
    ```json
    {
      "message": "Unauthorized"
    }
    ```
- **500 Internal Server Error**
  - Error during logout. Example:
    ```json
    {
      "message": "Error in logging out"
    }
    ```

---

## Captain Endpoints

### /captains/register

`POST /captains/register`

#### Description
Registers a new captain (driver) in the system. Validates input, hashes the password, creates a captain with vehicle details, and returns an authentication token along with the captain data.

#### Request Body
```
{
  "fullname": {
    "firstname": "string (min 3 chars, required)",
    "lastname": "string (min 3 chars, optional)"
  },
  "email": "string (valid email, required)",
  "password": "string (min 6 chars, required)",
  "vehicle": {
    "color": "string (min 3 chars, required)",
    "plate": "string (min 3 chars, required)",
    "capacity": "number (min 1, required)",
    "vehicleType": "string (car, motorcycle, auto, required)"
  }
}
```

##### Example
```
{
  "fullname": {
    "firstname": "Ali",
    "lastname": "Khan"
  },
  "email": "ali.khan@example.com",
  "password": "StrongPass123",
  "vehicle": {
    "color": "White",
    "plate": "ABC-1234",
    "capacity": 4,
    "vehicleType": "car"
  }
}
```

#### Responses
- **201 Created**
  - Captain registered successfully. Returns a JSON object with the authentication token and captain data.
  - Example:
    ```json
    {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "captain": {
        "_id": "60f7c2b5e1d2c8001c8e4b2a",
        "fullname": { "firstname": "Ali", "lastname": "Khan" },
        "email": "ali.khan@example.com",
        "vehicle": {
          "color": "White",
          "plate": "ABC-1234",
          "capacity": 4,
          "vehicleType": "car"
        },
        "status": "inactive"
      }
    }
    ```
- **400 Bad Request**
  - Validation failed or email/plate already exists. Example:
    ```json
    {
      "errors": [
        { "msg": "Color must be at least 3 characters long", "param": "vehicle.color", ... }
      ]
    }
    ```
    or
    ```json
    {
      "message": "Email already exists"
    }
    ```

#### Notes
- All required fields must be provided.
- The password is securely hashed before storage.
- The email and plate must be unique.
- Vehicle type must be one of: car, motorcycle, auto.

---

### /captains/login

`POST /captains/login`

#### Description
Authenticates a captain with email and password. Returns a JWT token and captain data if credentials are valid.

#### Request Body
```
{
  "email": "string (valid email, required)",
  "password": "string (min 6 chars, required)"
}
```

##### Example
```
{
  "email": "ali.khan@example.com",
  "password": "StrongPass123"
}
```

#### Responses
- **200 OK**
  - Login successful. Returns a JSON object with the authentication token and captain data.
  - Example:
    ```json
    {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "captain": {
        "_id": "60f7c2b5e1d2c8001c8e4b2a",
        "fullname": { "firstname": "Ali", "lastname": "Khan" },
        "email": "ali.khan@example.com",
        "vehicle": {
          "color": "White",
          "plate": "ABC-1234",
          "capacity": 4,
          "vehicleType": "car"
        },
        "status": "inactive"
      }
    }
    ```
- **400 Bad Request**
  - Validation failed or password is incorrect. Example:
    ```json
    {
      "message": "Invalid email or password"
    }
    ```
- **401 Unauthorized**
  - Email not found. Example:
    ```json
    {
      "message": "Invalid email or password"
    }
    ```

---

### /captains/profile

`GET /captains/profile`

#### Description
Returns the authenticated captain's profile information. Requires a valid JWT token (sent via cookie or Authorization header).

#### Headers
- `Authorization: Bearer <token>` (if not using cookies)

#### Responses
- **200 OK**
  - Returns the captain's profile data.
  - Example:
    ```json
    {
      "captain": {
        "_id": "60f7c2b5e1d2c8001c8e4b2a",
        "fullname": { "firstname": "Ali", "lastname": "Khan" },
        "email": "ali.khan@example.com",
        "vehicle": {
          "color": "White",
          "plate": "ABC-1234",
          "capacity": 4,
          "vehicleType": "car"
        },
        "status": "inactive"
      }
    }
    ```
- **404 Not Found**
  - Captain not found. Example:
    ```json
    {
      "message": "Captain not found"
    }
    ```
- **401 Unauthorized**
  - Missing or invalid token.

---

### /captains/logout

`GET /captains/logout`

#### Description
Logs out the authenticated captain by clearing the authentication token (cookie) and blacklisting the token. Requires a valid JWT token.

#### Headers
- `Authorization: Bearer <token>` (if not using cookies)

#### Responses
- **200 OK**
  - Logout successful. Example:
    ```json
    {
      "message": "Logged out successfully"
    }
    ```
- **401 Unauthorized**
  - Token missing or invalid. Example:
    ```json
    {
      "message": "Authentication token is missing"
    }
    ```
- **500 Internal Server Error**
  - Error during logout. Example:
    ```json
    {
      "message": "Error in logging out"
    }
    ```

---

## Example Successful Response

```
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2MGY3YzJiNWUxZDJjODAwMWM4ZTRiMmEiLCJpYXQiOjE2MjYyMzQ0MDB9.abc123def456ghi789jkl012mno345pqr678stu901vwx234yz567",
  "user": {
    "_id": "60f7c2b5e1d2c8001c8e4b2a",
    "fullname": { "firstname": "John", "lastname": "Doe" },
    "email": "john.doe@example.com"
  }
}
```

## Notes
- All required fields must be provided.
- The password is securely hashed before storage.
- The email must be unique.
- All protected endpoints require a valid JWT token (via cookie or Authorization header).
### /get-fare Endpoint

`GET /get-fare`

#### Description
Calculates and returns the estimated fare for a ride based on the pickup and destination locations and the selected vehicle type. Requires authentication.

#### Query Parameters
- `pickup`: string (required) — Pickup address or coordinates.
- `destination`: string (required) — Destination address or coordinates.

##### Example
```
GET /rides/get-fare?pickup=Baner,%20Pune&destination=Shivajinagar,%20Pune
```

#### Headers
- `Authorization: Bearer <token>`

#### Responses
- **200 OK**
  - Returns the estimated fare for each vehicle type.
  - Example:
    ```json
    {
      "car": 120,
      "motorcycle": 45,
      "auto": 60
    }
    ```
- **400 Bad Request**
  - Validation failed or missing parameters.
  - Example:
    ```json
    {
      "errors": [
        { "msg": "Invalid pickup address", "param": "pickup", ... }
      ]
    }
    ```
- **401 Unauthorized**
  - Missing or invalid token.
  - Example:
    ```json
    {
      "message": "Authentication token is missing"
    }
    ```
- **500 Internal Server Error**
  - Error during fare calculation.
  - Example:
    ```json
    {
      "message": "Error fetching distance/time: ..."
    }
    ```