# Student Registration System 2.0 🎓

A comprehensive, full-stack web application designed for universities and academic institutions to manage student registrations, courses, enrollments, and academic grades efficiently. 

## 📋 Table of Contents
- [Features](#features)
- [Technologies Used](#technologies-used)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Database Configuration](#database-configuration)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [Default Credentials](#default-credentials)
- [Deployment](#deployment)

---

## ✨ Features

- **Role-Based Access Control System:** Secure login and distinct dashboards for `admin` and `student` roles using JWT authentication.
- **Admin Dashboard:**
  - Manage users and student records (accept/reject/suspend).
  - Manage academic courses (add, update, delete).
  - Manage course enrollments and grading.
- **Student Dashboard:**
  - Profile management.
  - Browse and enroll in available courses.
  - View academic grades and enrollment statuses.
- **Secure Authentication:** Password hashing using `bcryptjs` and session management via JSON Web Tokens (`jsonwebtoken`).
- **Data Validation:** Robust backend data validation using `express-validator`.

---

## 🛠️ Technologies Used

- **Frontend:**
  - HTML5, CSS3 (Vanilla), JavaScript (ES6+).
  - Responsive design with custom CSS architecture.
- **Backend:**
  - Node.js & Express.js.
  - RESTful API Architecture.
- **Database:**
  - PostgreSQL (Relational Database management).
- **Security & Tools:**
  - `bcryptjs` (Password Hashing)
  - `jsonwebtoken` (Auth)
  - `dotenv` (Environment Variables)
  - `cors` (Cross-Origin Resource Sharing)

---

## 📁 Project Structure

```text
students_registration 2.0/
│
├── backend/                  # Node.js Express Server
│   ├── controllers/          # Route controller logic
│   ├── middleware/           # Auth and validation middlewares
│   ├── routes/               # Express API routes
│   ├── db.js                 # Database connection config
│   ├── server.js             # Main server entry point
│   ├── seed.js               # Database seeder script
│   └── package.json          # Backend dependencies
│
├── frontend/                 # Static Frontend Files
│   ├── admin/                # Admin portal pages 
│   ├── student/              # Student portal pages
│   ├── css/                  # Global and component stylesheets
│   ├── js/                   # Frontend logic and API integration
│   ├── index.html            # Landing Page
│   ├── login.html            # User login
│   └── register.html         # Student registration
│
├── schema.sql                # Database schema definitions
├── DEPLOYMENT.md             # Production deployment guide
├── ecosystem.config.js       # PM2 ecosystem configuration
└── package.json              # Main project scripts
```

---

## ⚙️ Prerequisites

Ensure you have the following installed on your local machine:
- **Node.js** (v16.x or higher)
- **npm** (Node Package Manager)
- **PostgreSQL** (v12 or higher)

---

## 🚀 Installation & Setup

1. **Clone the repository** (if applicable) or navigate to the project directory:
   ```bash
   cd "students_registration 2.0"
   ```

2. **Install Backend Dependencies**:
   You can use the root-level script to install backend dependencies:
   ```bash
   npm run install:backend
   ```
   *Alternatively, navigate manually:*
   ```bash
   cd backend
   npm install
   ```

---

## 🗄️ Database Configuration

1. Log into your PostgreSQL instance and create a new database:
   ```sql
   CREATE DATABASE students_registration_database;
   ```
2. Run the provided database schema to create tables and insert the default admin user:
   ```bash
   psql -U your_postgres_user -d students_registration_database -f schema.sql
   ```
3. (Optional) You can run the seed script to populate mock data:
   ```bash
   npm run seed
   ```

---

## 🔐 Environment Variables

Create a `.env` file inside the `backend/` directory and configure the following variables:

```env
PORT=5000
DB_USER=postgres
DB_PASSWORD=your_db_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=students_registration_database
JWT_SECRET=your_super_secret_jwt_key
```

---

## 🏃 Running the Application

From the root of the project, you can start the application using the scripts defined in the main `package.json`:

**Development Mode (with auto-reload):**
```bash
npm run dev
```

**Production Mode:**
```bash
npm start
```

The server will start on `http://localhost:5000` (or your defined PORT). 
To view the application, simply open `frontend/index.html` in your web browser or use a tool like Live Server.

---

## 🔑 Default Credentials

After successfully setting up the database via `schema.sql`, a default system administrator account is created.

- **Role:** Administrator
- **Email:** `admin@kcau.ac.ke`
- **Password:** `Admin@1234`

---

## 📡 API Endpoints & Standard Responses

The backend REST API returns structured JSON responses. Below are some common endpoints and their expected request/response formats:

### 1. Authentication Responses
**`POST /api/users/login`**
Logs in a user and returns a JSON Web Token.
- **Request Body:** `{ "email": "admin@kcau.ac.ke", "password": "password123" }`
- **Success Response (200 OK):**
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiIsIn...",
    "role": "admin",
    "name": "System Admin",
    "userId": 1
  }
  ```
- **Error Response (400 Bad Request):**
  ```json
  {
    "message": "Invalid Credentials"
  }
  ```

### 2. User Data Responses
**`GET /api/users/me`**
Fetches the currently authenticated profile (requires `Authorization: Bearer <token>` header).
- **Success Response (200 OK):**
  ```json
  {
    "id": 1,
    "name": "System Admin",
    "email": "admin@kcau.ac.ke",
    "role": "admin"
  }
  ```

### 3. Course Management Responses
**`GET /api/courses`**
Retrieves a catalog array of all courses.
- **Success Response (200 OK):**
  ```json
  [
    {
      "course_id": 1,
      "code": "CS101",
      "name": "Introduction to Computer Science",
      "description": "Basics of programming...",
      "credits": 3,
      "instructor": "Dr. John Doe",
      "capacity": 50,
      "semester": "Fall 2024"
    }
  ]
  ```

### 4. General Error Format
When something fails on the server, the standard response is universally structured as:
```json
{
  "message": "Server Error" // or contextual validation message
}
```

---

## 🌍 Deployment

For detailed instructions on deploying this system to a production environment (using PM2, Nginx, etc.), please refer to the [DEPLOYMENT.md](./DEPLOYMENT.md) file included in the root directory.

---
> Developed as an intuitive, scalable tool for educational administrators and students.