# IoT Web Application Dashboard

![React](https://img.shields.io/badge/Frontend-React-61DAFB.svg)
![Node.js](https://img.shields.io/badge/Backend-Node.js-339933.svg)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57.svg)

> **Academic Context**: This project was developed as an assignment for the **"Web and Database Applications Development"** course (8th Semester, Spring 2026) at the Department of Informatics and Telecommunications (Dit-Uoi), University of Ioannina.

This repository contains a full-stack web application designed to monitor and manage IoT sensor networks. The architecture is split into a React-based frontend and a Node.js/Express backend that utilizes an SQLite database. It features secure user authentication, role-based access control, and real-time data visualization.

---

## 📖 About the Project

This IoT Dashboard is a complete web application implementing modern full-stack development practices:

- **Secure Authentication**: User login with bcrypt-hashed passwords and session management.
- **Role-Based Access Control (RBAC)**: Two user roles (`admin` and `user`) with different permission levels. Admins can manage users and sensors; standard users have read-only access.
- **Real-Time Data Visualization**: Interactive charts displaying sensor telemetry (temperature, humidity) with historical data views.
- **Sensor Management**: Admin panel for creating, editing, and deleting IoT sensor devices and their measurement categories.
- **Sensor Simulator**: A built-in Node.js script (`sensor_simulator.js`) that generates realistic sensor telemetry for testing without physical hardware.
- **One-Click Launch**: A Windows batch script (`start_app.bat`) to start both frontend and backend simultaneously.

---

## 🖼️ Application Screenshots

### Login Screen
<p align="center">
  <img src="./screenshots/login.png" alt="Login Screen" width="60%">
</p>

### Main Dashboard
<p align="center">
  <img src="./screenshots/dashboard.png" alt="Dashboard" width="85%">
</p>

### Sensor History
<p align="center">
  <img src="./screenshots/history.png" alt="Sensor History" width="85%">
</p>

### Admin: User Management
<p align="center">
  <img src="./screenshots/admin_users.png" alt="Admin Users" width="85%">
</p>

### Admin: Sensor Management
<p align="center">
  <img src="./screenshots/admin_sensors.png" alt="Admin Sensors" width="85%">
</p>

---

## 📂 Repository Structure

```text
Web-App-Assignment/
├── backend/                    # Node.js backend server and database
│   ├── server.js               # Express.js API server
│   ├── database.js             # SQLite database initialization and queries
│   ├── sensor_simulator.js     # Script to simulate sensor data
│   └── iot_database.sqlite     # SQLite database file
├── frontend/                   # React frontend application (Vite)
│   ├── src/                    # React components and pages
│   └── package.json            # Frontend dependencies
├── screenshots/                # Application UI screenshots
├── seed_data.sql               # Initial database schema and seed data
└── start_app.bat               # Windows batch script to launch the stack
```

## 📄 File Descriptions

| Directory / File | Description |
| :--- | :--- |
| **`backend/`** | Contains the Express.js server (`server.js`), database interaction logic (`database.js`), and a script to simulate incoming sensor telemetry (`sensor_simulator.js`). It manages RESTful API endpoints for user authentication and data retrieval. |
| **`frontend/`** | The React application built with Vite. It includes the user interface for the main dashboard, historical data charts, and admin panels for user and sensor management. |
| **`screenshots/`** | Visual demonstrations of the application in action, showing the login screen, dashboard, sensor history, and admin panels. |
| **`seed_data.sql`** | SQL script used to bootstrap the SQLite database (`iot_database.sqlite`) with initial tables (Users, Sensors, Readings, Categories, Measurements) and default accounts. |
| **`start_app.bat`** | A convenient batch script that concurrently installs dependencies (if missing) and starts both the frontend development server and the backend API on Windows. |

---

## ⚙️ Setup & Execution

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+) installed.

### Quick Start (Windows)
Simply run the provided batch script to launch both ends of the application simultaneously:
```cmd
start_app.bat
```

### Manual Start
If you prefer to start the services manually or are on a non-Windows OS:

**1. Start the Backend:**
```bash
cd backend
npm install
node server.js
```
*The API will run on `http://localhost:5000`.*

**2. Start the Frontend:**
Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
*The React app will be accessible at `http://localhost:5173`.*

### Demo Accounts

| Username | Password | Role |
| :--- | :--- | :--- |
| `admin` | `admin123` | Administrator (full access) |
| `user1` | `user123` | Standard User (read-only) |

---

## 👨‍💻 Author

This project was developed at the **Department of Informatics and Telecommunications, University of Ioannina (Arta, Greece)**.

- **George Petrakis** (petrakisgeorge@icloud.com)

---

## 📜 License

This project is licensed under the [MIT License](LICENSE).

*University of Ioannina - Department of Informatics and Telecommunications (Arta, Greece)*
