# PulseWorks AI

React + Vite frontend and Express + MongoDB backend.

## Run MongoDB
Make sure the local MongoDB Windows service is running. The backend connects to:
`mongodb://127.0.0.1:27017/PulseWork`

The task collection is `PulseWork.tasks`.

## Run the backend
Open PowerShell in `PulseWorks_AI/backend`:

```powershell
npm install
npm start
```

Expected terminal messages:
- MongoDB connected successfully!
- PulseWorks AI API running at http://localhost:3000

## Run the frontend
Open another PowerShell window in `PulseWorks_AI/frontend`:

```powershell
npm install
npm run dev
```

Open the Vite URL shown in the terminal, usually `http://localhost:5173`.

## Existing APIs
The task API paths and methods remain:
- GET `/api/tasks`
- GET `/api/tasks/:id`
- POST `/api/tasks`
- PUT `/api/tasks/:id`
- DELETE `/api/tasks/:id`

The users API and Users page are kept as they were in the uploaded project. User data still uses the existing in-memory users route.

## Login and signup note
The login and signup screens use browser localStorage for this beginner frontend demonstration. They are not connected to a real authentication API and passwords are not securely stored. Do not use real passwords or treat this as production authentication.

## Task fields
The current MongoDB Task model and API support: `id`, `title`, `description`, `status`, and `owner`. The create-task screen uses those existing fields and does not add new API fields.
