# ProjectFlow — Project Management Tool (MERN Stack)

A full-stack project management tool built with **MongoDB, Express.js, React.js, Node.js**, matching the spec:

- ✅ Task assignment and tracking
- ✅ Kanban board for workflows (drag & drop)
- ✅ Team collaboration with comments
- ✅ Project analytics and reporting
- ✅ **Advanced add-on:** Gantt chart for project timelines

---

## 1. Project Structure

```
project-management-tool/
├── backend/          # Node.js + Express + MongoDB REST API
│   ├── config/db.js
│   ├── models/        (User, Project, Task, Comment)
│   ├── routes/         (auth, projects, tasks, analytics)
│   ├── middleware/auth.js
│   └── server.js
└── frontend/          # React app
    └── src/
        ├── api/api.js
        ├── context/AuthContext.jsx
        └── components/ (Login, Register, ProjectList, ProjectBoard,
                          KanbanBoard, TaskCard, TaskModal, GanttChart,
                          Analytics, Members, Navbar)
```

## 2. Prerequisites

- Node.js 18+ and npm
- A MongoDB instance — either:
  - Local MongoDB (`mongodb://127.0.0.1:27017`), or
  - A free MongoDB Atlas cluster (recommended if you don't want to install MongoDB locally)

## 3. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# edit .env and set MONGO_URI and a strong JWT_SECRET
npm run dev        # starts on http://localhost:5000 (uses nodemon)
# or: npm start
```

### Backend environment variables (`.env`)
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/pm-tool
JWT_SECRET=change_this_to_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:3000
```

## 4. Frontend Setup

The frontend was written as a standard **Create React App** project (so it runs with `react-scripts`), which keeps setup to a single `npx create-react-app` + drop-in of these files. To run it:

```bash
cd frontend
npx create-react-app . --template minimal 2>/dev/null || true   # only if node_modules/react-scripts is missing
npm install
cp .env.example .env
npm start           # starts on http://localhost:3000
```

> If you already have a CRA scaffold, just make sure `src/`, `public/index.html`, and `package.json` match the files provided here, then run `npm install && npm start`.

### Frontend environment variables (`.env`)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## 5. How to Use

1. Register a new account, then log in.
2. Click **+ New Project** to create a project (with optional start/end dates).
3. Open the project board:
   - **Board** tab — Kanban board with 4 columns (To Do, In Progress, Review, Done). Drag cards between columns, click a card to edit details or add comments.
   - **Gantt Chart** tab — visual timeline of all tasks that have a start/due date.
   - **Analytics** tab — completion rate, overdue count, status/priority breakdown, and workload per team member.
   - **Members** tab — search existing users by name/email and add them to the project so they can be assigned tasks.

## 6. API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/users?search=` | Search users (to add as members) |
| GET/POST | `/api/projects` | List / create projects |
| GET/PUT/DELETE | `/api/projects/:id` | Get / update / delete a project |
| POST | `/api/projects/:id/members` | Add a team member |
| GET/POST | `/api/tasks?project=` | List / create tasks |
| PUT | `/api/tasks/:id` | Update task |
| PATCH | `/api/tasks/:id/move` | Move task between kanban columns |
| DELETE | `/api/tasks/:id` | Delete task |
| GET/POST | `/api/tasks/:id/comments` | List / add comments (collaboration) |
| GET | `/api/analytics/:projectId` | Analytics & reporting data |

## 7. Notes on "Advanced Add-on"

The Gantt chart is built as a lightweight custom component (no paid libraries), rendering task bars across a day-by-day timeline computed from each task's `startDate`/`dueDate`, color-coded by status. This satisfies the "Add a Gantt chart for project timelines" requirement without extra dependencies.

## 8. Security Notes

- Passwords are hashed with bcrypt before storage.
- All project/task/comment routes require a valid JWT (`Authorization: Bearer <token>`).
- This is a learning/demo-quality implementation — for production, add stricter role-based permission checks (e.g., only project members can view/edit a project's tasks), rate limiting, and input validation middleware (e.g., `express-validator`).
