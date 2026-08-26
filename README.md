# Photo Gallery REST API

A backend REST API for a MERN photo-storage application. It provides JWT authentication, user profiles, administrator user management, and Cloudinary-backed photo CRUD.

## Features

- Passwords hashed with bcrypt and never returned by the API
- JWT bearer authentication with expiry
- `user` and `admin` authorization
- In-memory Multer uploads with file type and size limits
- Cloudinary upload, replacement, and deletion
- Owner/admin enforcement for photo changes
- Mongoose validation, timestamps, and unique normalized emails
- Exported Postman collection with assertions for every required route

## Setup

Requirements: Node.js 20+, MongoDB, and a Cloudinary account.

```bash
npm install
copy .env.example .env
```

Fill in `.env` with your MongoDB URI, a long random JWT secret, and the three Cloudinary credentials. Then start the API:

```bash
npm run dev
```

The API defaults to `http://localhost:5000`. Confirm it with `GET /api/health`.

## Create the first administrator

Public signup deliberately creates only normal users. With MongoDB running and `.env` configured, create the initial administrator locally:

```bash
npm run create-admin -- Admin admin@example.com AdminPassword123!
```

Running the command for an existing email promotes that account instead of creating a duplicate.

## API routes

| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/signup` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/users/me` | Authenticated |
| PUT | `/api/users/me` | Authenticated |
| GET | `/api/users` | Admin |
| DELETE | `/api/users/:userId` | Admin |
| PUT | `/api/users/:userId/promote` | Admin |
| PUT | `/api/users/:userId/demote` | Admin |
| GET | `/api/photos` | Authenticated |
| GET | `/api/photos/all` | Admin |
| POST | `/api/photos` | Authenticated |
| PUT | `/api/photos/:photoId` | Owner or admin |
| DELETE | `/api/photos/:photoId` | Owner or admin |

Upload and update requests use `multipart/form-data`; the image field is named `image`. All protected routes require `Authorization: Bearer <token>`.

## Postman tests

Import both files from [`postman`](./postman):

- `Photo-Gallery-API.postman_collection.json`
- `Photo-Gallery-API.postman_environment.json`

Select **Photo Gallery API - Local**, ensure its admin credentials match the account created above, and choose a local image in **POST Upload Photo**. Run the full collection in order. It creates a unique user, stores tokens and IDs automatically, tests every required endpoint, deletes the uploaded photo, and removes the test user.

## Automated checks

```bash
npm test
```

## GitHub submission

Do not commit `.env`. Create an empty GitHub repository, then run:

```bash
git init
git add .
git commit -m "Build photo gallery REST API"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

Submit the resulting repository URL.
