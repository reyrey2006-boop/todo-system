## Todo System (Full-Stack Web Application)

## Overview

This is a full-stack Todo List web application that allows users to register, log in, and manage their tasks efficiently. The system supports full CRUD operations, task filtering, search functionality, due date management, and inline editing.

---

## Features

* User Registration and Login (JWT Authentication)
* Create, Read, Update, Delete Tasks
* Mark tasks as completed
* Search tasks in real-time
* Filter tasks (All, Completed, Incomplete)
* Due date support
* Inline task editing
* Responsive user interface

---

## Technologies Used

* Frontend: HTML, CSS, Vanilla JavaScript
* Backend: Node.js, Express
* Database: JSON Server
* Authentication: JSON Web Token (JWT)

---

## Project Structure

```
project-root/
├── controllers/
├── middleware/
├── models/
├── routes/
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── db.json
├── server.js
├── package.json
└── README.md
```

---

## Setup Instructions

### 1. Clone the repository

```
git clone https://github.com/reyrey2006-boop/todo-system.git
```

### 2. Navigate to the project folder

```
cd todo-system
```

### 3. Install dependencies

```
npm install
```

---

## Run the Application

### Step 1: Start JSON Server (Database)

```
npx json-server --watch db.json --port 3001
```

### Step 2: Start Backend Server

```
npm start
```

OR (if no script defined):

```
node server.js
```

### Step 3: Open Frontend

* Open `public/index.html` in your browser
  OR
* Use Live Server in VS Code

---

## Authentication Notes

* Login will return a JWT token
* This token is required to access protected routes (e.g., /tasks)
* Token is stored on the frontend and sent in request headers

---

## API Endpoints (Sample)

### Auth

* POST /login
* POST /signup

### Tasks

* GET /tasks
* POST /tasks
* PUT /tasks/:id
* DELETE /tasks/:id

---

## Notes

* Do NOT upload node_modules
* JSON Server is used for development only (not production)
* Ensure ports 3000 and 3001 are available

---

## Author

REYNAND ARGALLON
