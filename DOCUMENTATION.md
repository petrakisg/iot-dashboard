# IoT Dashboard — Τεκμηρίωση Εφαρμογής

> **Μάθημα:** Ανάπτυξη Εφαρμογών Ιστού και Βάσεων Δεδομένων  
> **Εξάμηνο:** 8ο  
> **Τμήμα:** Πληροφορικής & Τηλεπικοινωνιών — Πανεπιστήμιο Ιωαννίνων  
> **Αριθμός Μητρώου:** 2814  

---

## Πίνακας Περιεχομένων

1. [Γενική Περιγραφή](#1-γενική-περιγραφή)
2. [Τεχνολογίες & Εξαρτήσεις](#2-τεχνολογίες--εξαρτήσεις)
3. [Δομή Αρχείων](#3-δομή-αρχείων)
4. [Βάση Δεδομένων (SQLite)](#4-βάση-δεδομένων-sqlite)
5. [Backend — REST API Server](#5-backend--rest-api-server)
6. [Frontend — React SPA](#6-frontend--react-spa)
7. [Προσομοιωτής Αισθητήρα](#7-προσομοιωτής-αισθητήρα)
8. [Σύστημα Αυθεντικοποίησης & Εξουσιοδότησης](#8-σύστημα-αυθεντικοποίησης--εξουσιοδότησης)
9. [Οδηγίες Εγκατάστασης & Εκκίνησης](#9-οδηγίες-εγκατάστασης--εκκίνησης)
10. [Αρχικοί Λογαριασμοί Demo](#10-αρχικοί-λογαριασμοί-demo)
11. [Αρχιτεκτονικές Αποφάσεις & Παρατηρήσεις](#11-αρχιτεκτονικές-αποφάσεις--παρατηρήσεις)
12. [Δυσκολίες & Αντιμετώπιση](#12-δυσκολίες--αντιμετώπιση)
13. [Μελλοντικές Επεκτάσεις](#13-μελλοντικές-επεκτάσεις)

---

## 1. Γενική Περιγραφή

Η εφαρμογή **IoT Dashboard** είναι μια πλήρης web εφαρμογή (full-stack) για τη διαχείριση, παρακολούθηση και οπτικοποίηση δεδομένων από αισθητήρες Internet of Things (IoT). Σχεδιάστηκε σύμφωνα με τις απαιτήσεις της εκφώνησης του μαθήματος «Ανάπτυξη Εφαρμογών Ιστού και Βάσεων Δεδομένων».

Η αρχιτεκτονική ακολουθεί το μοντέλο **Client-Server** με πλήρη διαχωρισμό frontend και backend:

- **Backend (REST API):** Node.js / Express.js — Διαχειρίζεται τη βάση δεδομένων, τους χρήστες, τους αισθητήρες και τις μετρήσεις μέσω RESTful endpoints.
- **Frontend (SPA):** React / Vite — Σύγχρονο Single Page Application με glassmorphism design, αυτόματη ανανέωση (real-time) και responsive γραφήματα.
- **Sensor Simulator:** Node.js script που προσομοιώνει αισθητήρα ESP32, στέλνοντας περιοδικά δεδομένα θερμοκρασίας και υγρασίας μέσω HTTP POST.

### Βασικά Χαρακτηριστικά

| Χαρακτηριστικό | Περιγραφή |
|---|---|
| **Αυθεντικοποίηση JWT** | Login/Logout με JSON Web Tokens, ρόλοι admin/user |
| **Dashboard Real-time** | Κάρτες σύνοψης, γραφήματα, auto-refresh κάθε 5 δευτερόλεπτα |
| **Ιστορικό Μετρήσεων** | Γράφημα χρονοσειράς με φίλτρα (ώρα/μέρα/μήνας/προσαρμοσμένο εύρος) |
| **CRUD Αισθητήρων** | Δημιουργία, Ανάγνωση, Ενημέρωση, Διαγραφή (μόνο admin) |
| **CRUD Χρηστών** | Δημιουργία, Ανάγνωση, Ενημέρωση, Διαγραφή (μόνο admin) |
| **Webhook Endpoint** | REST endpoint για λήψη δεδομένων από πραγματικούς αισθητήρες |
| **Role-Based Access** | Πρόσβαση βάσει ρόλου (admin/user) σε middleware και UI |
| **Responsive Design** | Glassmorphism UI, κάθετα scalable γραφήματα |

---

## 2. Τεχνολογίες & Εξαρτήσεις

### Backend (Node.js)

| Πακέτο | Έκδοση | Χρήση |
|---|---|---|
| `express` | ^5.2.1 | HTTP server & routing — το κεντρικό framework |
| `cors` | ^2.8.6 | Cross-Origin Resource Sharing — επιτρέπει στο frontend (port 5173) να επικοινωνεί με το backend (port 5000) |
| `jsonwebtoken` | ^9.0.3 | Δημιουργία & επαλήθευση JWT tokens για αυθεντικοποίηση |
| `bcrypt` | ^6.0.0 | Κρυπτογραφικό hashing κωδικών πρόσβασης με salt |
| `sqlite3` | ^6.0.1 | SQLite driver — serverless σχεσιακή βάση δεδομένων |
| `dotenv` | ^17.4.2 | Μεταβλητές περιβάλλοντος (εγκατεστημένο, διαθέσιμο για μελλοντική χρήση) |

### Frontend (React)

| Πακέτο | Χρήση |
|---|---|
| `react` + `react-dom` (v19) | Core React framework για δημιουργία UI components |
| `react-router-dom` (v7) | Client-side routing — πλοήγηση χωρίς ανανέωση σελίδας |
| `axios` | HTTP client με interceptors για API requests |
| `recharts` | Βιβλιοθήκη γραφημάτων (PieChart, LineChart) |
| `lucide-react` | Σύγχρονα SVG εικονίδια (Activity, History, Settings κ.λπ.) |
| `vite` | Development server & build tool (ταχύτερο από webpack) |

### Γιατί δεν χρησιμοποιήθηκε Flask/Python

Η εκφώνηση ζητούσε REST API backend. Αν και η Flask (Python) είναι δημοφιλής επιλογή, προτιμήθηκε η Express.js (Node.js) για τους εξής λόγους:

1. **Ενιαίο οικοσύστημα JavaScript** — Και το frontend (React) και το backend μοιράζονται την ίδια γλώσσα, κάτι που μειώνει τη γνωστική πολυπλοκότητα.
2. **Ασύγχρονη φύση** — Η Node.js είναι βελτιστοποιημένη για I/O-bound εργασίες (HTTP requests, database queries), κάτι ιδανικό για IoT εφαρμογές.
3. **npm ecosystem** — Πλούσιο σε πακέτα ειδικά σχεδιασμένα για web APIs (express, jsonwebtoken, bcrypt).
4. **Σύγχρονη προσέγγιση** — Η αρχιτεκτονική MERN/MEVN (MongoDB/Express/Vue-React/Node) είναι ευρέως διαδεδομένη στη βιομηχανία.

---

## 3. Δομή Αρχείων

```
assignment_2814/
├── README.md                    # Σύντομος οδηγός εκκίνησης
├── DOCUMENTATION.md             # Πλήρης τεκμηρίωση (αυτό το αρχείο)
├── start_app.bat                # Batch script εκκίνησης (Windows)
├── seed_data.sql                # SQL schema & αρχικά δεδομένα
│
├── backend/
│   ├── package.json             # Εξαρτήσεις backend (npm)
│   ├── server.js                # Κεντρικός Express API Server
│   ├── database.js              # Αρχικοποίηση SQLite & Seed Data
│   ├── sensor_simulator.js      # Προσομοιωτής αισθητήρα ESP32
│   └── iot_database.sqlite      # Αρχείο βάσης δεδομένων (δημιουργείται αυτόματα)
│
└── frontend/
    ├── package.json             # Εξαρτήσεις frontend (npm)
    ├── vite.config.js           # Ρυθμίσεις Vite bundler
    ├── index.html               # HTML entry point
    └── src/
        ├── main.jsx             # React entry point (BrowserRouter, AuthProvider)
        ├── App.jsx              # Κεντρικό component (Routing, Layout)
        ├── index.css            # Κεντρικό CSS (Light theme, Glassmorphism)
        │
        ├── api/
        │   └── api.js           # Axios instance με request/response interceptors
        │
        ├── contexts/
        │   └── AuthContext.jsx  # React Context: Αυθεντικοποίηση (login, logout, user state)
        │
        ├── components/
        │   ├── Header.jsx       # Μπάρα κεφαλίδας (τίτλος σελίδας, ημερομηνία/ώρα)
        │   └── Sidebar.jsx      # Πλευρικό μενού πλοήγησης + ενεργοί χρήστες
        │
        └── pages/
            ├── Login.jsx        # Σελίδα σύνδεσης
            ├── Dashboard.jsx    # Κεντρικός πίνακας ελέγχου (Επισκόπηση)
            ├── History.jsx      # Ιστορικό μετρήσεων (Γράφημα χρονοσειράς)
            └── Admin.jsx        # Σελίδα διαχείρισης (CRUD αισθητήρων & χρηστών)
```

---

## 4. Βάση Δεδομένων (SQLite)

Η εφαρμογή χρησιμοποιεί **SQLite** — μια serverless, file-based σχεσιακή βάση δεδομένων. Το αρχείο `iot_database.sqlite` δημιουργείται αυτόματα κατά την πρώτη εκκίνηση του backend μέσω του `database.js`.

### 4.1. Σχεσιακό Μοντέλο (ER Diagram)

```
┌──────────────┐     ┌───────────────────┐     ┌──────────────┐
│    users     │     │ sensor_categories │     │  categories  │
├──────────────┤     ├───────────────────┤     ├──────────────┤
│ id (PK)      │     │ sensor_id (FK)    │──→  │ id (PK)      │
│ username     │     │ category_id (FK)  │──→  │ name         │
│ password     │     └───────────────────┘     └──────────────┘
│ full_name    │              ↑                       ↑
│ email        │              │                       │
│ role         │     ┌──────────────┐     ┌──────────────────┐
└──────────────┘     │   sensors    │     │  measurements    │
                     ├──────────────┤     ├──────────────────┤
                     │ id (PK)      │←──  │ id (PK)          │
                     │ device_id    │     │ sensor_id (FK)   │
                     │ name         │     │ category_id (FK) │
                     │ description  │     │ value            │
                     └──────────────┘     │ timestamp        │
                                          └──────────────────┘
```

### 4.2. Πίνακες

#### `users` — Χρήστες συστήματος
| Στήλη | Τύπος | Περιγραφή |
|---|---|---|
| `id` | INTEGER PK AUTOINCREMENT | Μοναδικό αναγνωριστικό |
| `username` | TEXT UNIQUE NOT NULL | Όνομα χρήστη (μοναδικό) |
| `password` | TEXT NOT NULL | Κρυπτογραφημένος κωδικός (bcrypt hash, 10 salt rounds) |
| `full_name` | TEXT NOT NULL | Πλήρες ονοματεπώνυμο |
| `email` | TEXT UNIQUE NOT NULL | Διεύθυνση email (μοναδικό) |
| `role` | TEXT NOT NULL CHECK | Ρόλος: `'admin'` ή `'user'` (CHECK constraint) |

#### `categories` — Κατηγορίες μετρήσεων
| Στήλη | Τύπος | Περιγραφή |
|---|---|---|
| `id` | INTEGER PK AUTOINCREMENT | Μοναδικό αναγνωριστικό |
| `name` | TEXT UNIQUE NOT NULL | Όνομα κατηγορίας (π.χ. «Θερμοκρασία», «Υγρασία») |

#### `sensors` — Αισθητήρες IoT
| Στήλη | Τύπος | Περιγραφή |
|---|---|---|
| `id` | INTEGER PK AUTOINCREMENT | Μοναδικό αναγνωριστικό |
| `device_id` | TEXT UNIQUE NOT NULL | Αναγνωριστικό συσκευής (π.χ. «ESP32_C6_NODE») |
| `name` | TEXT NOT NULL | Ονομασία αισθητήρα |
| `description` | TEXT | Προαιρετική περιγραφή |

#### `sensor_categories` — Σύνδεση αισθητήρων με κατηγορίες (Many-to-Many)
| Στήλη | Τύπος | Περιγραφή |
|---|---|---|
| `sensor_id` | INTEGER FK → sensors(id) | ON DELETE CASCADE |
| `category_id` | INTEGER FK → categories(id) | ON DELETE CASCADE |
| | PRIMARY KEY (sensor_id, category_id) | Σύνθετο πρωτεύον κλειδί |

#### `measurements` — Ιστορικό μετρήσεων
| Στήλη | Τύπος | Περιγραφή |
|---|---|---|
| `id` | INTEGER PK AUTOINCREMENT | Μοναδικό αναγνωριστικό |
| `sensor_id` | INTEGER FK → sensors(id) | ON DELETE CASCADE |
| `category_id` | INTEGER FK → categories(id) | ON DELETE CASCADE |
| `value` | REAL NOT NULL | Αριθμητική τιμή μέτρησης (π.χ. 24.5) |
| `timestamp` | DATETIME DEFAULT CURRENT_TIMESTAMP | Χρονοσφραγίδα |

### 4.3. Αρχικά Δεδομένα (Seed Data)

Κατά την πρώτη εκκίνηση, η `seedData()` στο `database.js` εισάγει:

- **2 Κατηγορίες:** Θερμοκρασία (id=1), Υγρασία (id=2)
- **2 Χρήστες:**
  - `admin` / `admin123` (ρόλος: admin)
  - `user1` / `user123` (ρόλος: user)
- **1 Αισθητήρα:** `ESP32_C6_NODE` — «Κεντρικός Αισθητήρας Περιβάλλοντος»
  - Συνδεδεμένος με κατηγορίες: Θερμοκρασία + Υγρασία
- **10 Δοκιμαστικές Μετρήσεις:** Τυχαίες τιμές θερμοκρασίας (20-30°C) και υγρασίας (40-60%)

---

## 5. Backend — REST API Server

**Αρχείο:** `backend/server.js`  
**Port:** `5000`  
**Base URL:** `http://localhost:5000/api`

### 5.1. Middleware Αυθεντικοποίησης

#### `authenticateToken(req, res, next)`
- Εξάγει το JWT token από το header `Authorization: Bearer <token>`
- Επαληθεύει εγκυρότητα μέσω `jwt.verify()`
- Αν είναι έγκυρο: προσθέτει `req.user` (id, username, role, full_name) και καλεί `next()`
- Αν δεν υπάρχει token: `401 Unauthorized`
- Αν το token είναι άκυρο/expired: `403 Forbidden`

#### `requireAdmin(req, res, next)`
- Ελέγχει αν `req.user.role === 'admin'`
- Αν δεν είναι admin: `403 Forbidden — Απαιτούνται δικαιώματα διαχειριστή`

### 5.2. API Endpoints

#### Authentication (Αυθεντικοποίηση)

| Method | URL | Auth | Περιγραφή |
|---|---|---|---|
| `POST` | `/api/auth/login` | Κανένα | Login — Λαμβάνει `{username, password}`, επιστρέφει `{token, user}` |
| `GET` | `/api/auth/me` | JWT | Επαλήθευση token — Επιστρέφει τα στοιχεία του συνδεδεμένου χρήστη |

**Διαδικασία Login (Αναλυτικά):**
1. Ο client στέλνει `{username, password}` μέσω POST
2. Αναζήτηση χρήστη στη ΒΔ: `SELECT * FROM users WHERE username = ?`
3. Σύγκριση κωδικού: `bcrypt.compare(password, user.password)`
4. Αν ταιριάζει: δημιουργία JWT μέσω `jwt.sign({id, username, role, full_name}, secret, {expiresIn: '24h'})`
5. Επιστροφή `{token, user: {id, username, role, full_name}}`

#### Users — Διαχείριση Χρηστών (μόνο Admin)

| Method | URL | Auth | Περιγραφή |
|---|---|---|---|
| `GET` | `/api/users` | Admin | Λίστα όλων των χρηστών (χωρίς πεδίο password) |
| `POST` | `/api/users` | Admin | Δημιουργία νέου χρήστη — hash κωδικού μέσω `bcrypt.hash(password, 10)` |
| `PUT` | `/api/users/:id` | Admin | Ενημέρωση χρήστη — αν δοθεί password, γίνεται re-hash |
| `DELETE` | `/api/users/:id` | Admin | Διαγραφή χρήστη |

#### Categories — Κατηγορίες

| Method | URL | Auth | Περιγραφή |
|---|---|---|---|
| `GET` | `/api/categories` | JWT | Λίστα κατηγοριών μετρήσεων |

#### Sensors — Αισθητήρες (CRUD)

| Method | URL | Auth | Περιγραφή |
|---|---|---|---|
| `GET` | `/api/sensors` | JWT | Λίστα αισθητήρων με JOIN σε κατηγορίες (`GROUP_CONCAT`) |
| `POST` | `/api/sensors` | Admin | Δημιουργία αισθητήρα + σύνδεση με κατηγορίες (sensor_categories) |
| `PUT` | `/api/sensors/:id` | Admin | Ενημέρωση αισθητήρα + αντικατάσταση κατηγοριών (DELETE + INSERT) |
| `DELETE` | `/api/sensors/:id` | Admin | Διαγραφή αισθητήρα (CASCADE: σβήνει αυτόματα μετρήσεις & σχέσεις) |

**Παρατήρηση:** Το GET `/api/sensors` χρησιμοποιεί `GROUP_CONCAT` SQL function για να ενώσει τα ονόματα και IDs κατηγοριών σε comma-separated strings, τα οποία μετά μετατρέπονται σε JavaScript arrays.

#### Measurements — Μετρήσεις

| Method | URL | Auth | Περιγραφή |
|---|---|---|---|
| `GET` | `/api/measurements/:sensorId` | JWT | Μετρήσεις αισθητήρα (με limit ή date range) |

**Query Parameters:**
- `limit` (default: 200): Μέγιστος αριθμός μετρήσεων
- `startDate` & `endDate`: ISO 8601 format — αν δοθούν, το limit αυξάνεται σε 1000
- Τα αποτελέσματα κάνουν `.reverse()` ώστε να εμφανίζονται σε χρονολογική σειρά (παλαιότερα πρώτα)

#### Statistics — Στατιστικά Dashboard

| Method | URL | Auth | Περιγραφή |
|---|---|---|---|
| `GET` | `/api/stats` | JWT | Συγκεντρωτικά στατιστικά για το dashboard |

**Επιστρέφει:**
- `sensors_count` — Πλήθος αισθητήρων
- `users_count` — Πλήθος χρηστών
- `category_dist` — Κατανομή αισθητήρων ανά κατηγορία (για PieChart)
- `measurements_count` — Σύνολο μετρήσεων ανά κατηγορία
- `latest_temperature` / `latest_humidity` — Τελευταίες τιμές
- `temp_trend` / `hum_trend` — Μεταβολή σε σχέση με προηγούμενη μέτρηση
- `recent_temperatures` — Τελευταίες 15 μετρήσεις θερμοκρασίας & υγρασίας (για LineChart)

#### Webhook — Υποδοχή δεδομένων εξωτερικών αισθητήρων

| Method | URL | Auth | Περιγραφή |
|---|---|---|---|
| `POST` | `/api/measurements/webhook` | API_KEY | Εισαγωγή μετρήσεων από φυσικό αισθητήρα |

**Payload:**
```json
{
    "device_id": "ESP32_C6_NODE",
    "api_key": "iot_secret_key_2026",
    "temperature": 25.5,
    "humidity": 45.2
}
```

Αυτό το endpoint δεν απαιτεί JWT token αλλά χρησιμοποιεί ένα στατικό API key για αυθεντικοποίηση. Αναζητά τον αισθητήρα μέσω `device_id` και εισάγει δύο εγγραφές στον πίνακα `measurements` (μία για θερμοκρασία, μία για υγρασία).

---

## 6. Frontend — React SPA

### 6.1. Αρχιτεκτονική

```
React.StrictMode
  └─ BrowserRouter          ← Client-side routing (react-router-dom)
      └─ AuthProvider       ← Context: login/logout/user state
          └─ App            ← Routing + Layout (Sidebar + Header + Content)
```

### 6.2. App Component & Routing

**Layout:**
```
┌─────────────────────────────────────────────┐
│  Sidebar (300px)  │   Header                │
│                   │─────────────────────────│
│  - Επισκόπηση     │   Page Content (Route)  │
│  - Ιστορικό       │                         │
│  - Διαχείριση*    │   Dashboard / History / │
│                   │   Admin / Login         │
│  Ενεργοί Χρήστες* │                         │
│                   │                         │
│  [Χρήστης]        │                         │
│  [Αποσύνδεση]     │                         │
└─────────────────────────────────────────────┘
*μόνο για admin
```

**Routes:**

| Path | Component | Προστασία |
|---|---|---|
| `/login` | `<Login />` | Δημόσιο (αν ήδη συνδεδεμένος → redirect σε `/`) |
| `/` | `<Dashboard />` | `ProtectedRoute` (απαιτεί login) |
| `/history/:sensorId?` | `<History />` | `ProtectedRoute` |
| `/admin` | `<Admin />` | `ProtectedRoute` + `requireAdmin` |
| `*` | Redirect → `/` | Catch-all |

**ProtectedRoute Component:**
- Ελέγχει αν υπάρχει `user` στο AuthContext
- Αν δεν υπάρχει → redirect σε `/login`
- Αν `requireAdmin=true` και `user.role !== 'admin'` → redirect σε `/`

### 6.3. Components

#### Sidebar (`components/Sidebar.jsx`)

- **Τίτλος:** «IoT Dashboard»
- **Μενού πλοήγησης:** Επισκόπηση, Ιστορικό, Διαχείριση (μόνο admin)
  - Χρησιμοποιεί `NavLink` (react-router-dom) με CSS active class
  - Lucide εικονίδια: Activity, History, Settings
- **Ενεργοί Χρήστες (μόνο admin):** Λίστα με κάρτες χρηστών που εμφανίζουν username, ονοματεπώνυμο, email, role badge
  - Κλικ σε χρήστη → πλοήγηση στη Διαχείριση με αυτόματη φόρτωση φόρμας επεξεργασίας (μέσω `useNavigate` + `location.state`)
  - Ανανέωση λίστας κάθε 5 δευτερόλεπτα
- **Footer:** Εμφάνιση ονοματεπώνυμου χρήστη + κουμπί Αποσύνδεσης

#### Header (`components/Header.jsx`)

- **Αριστερά:** Δυναμικός τίτλος σελίδας βάσει τρέχοντος route
- **Δεξιά:** Ημερομηνία & ώρα σε πραγματικό χρόνο (ανανέωση ανά δευτερόλεπτο, locale `el-GR`)

### 6.4. Σελίδες

#### Login (`pages/Login.jsx`)

- Φόρμα σύνδεσης: πεδία username & password
- Toggle εμφάνισης κωδικού (Eye/EyeOff εικονίδια)
- Μήνυμα σφάλματος σε κόκκινο alert box
- Demo credentials κάτω από τη φόρμα
- Καλεί `AuthContext.login()` → αποθηκεύει JWT στο `localStorage` → redirect σε `/`

#### Dashboard (`pages/Dashboard.jsx`)

**Auto-refresh:** Κάθε 5 δευτερόλεπτα μέσω `setInterval`

**Δομή:**

1. **Κάρτες Σύνοψης (Metric Cards):**
   - Ενεργοί Αισθητήρες & Χρήστες (κοινή κάρτα, μόνο admin)
   - Τρέχουσα Θερμοκρασία (°C) με trend badge (↑ αύξηση / ↓ μείωση)
   - Τρέχουσα Υγρασία (%) με trend badge
   - Συνολικές Μετρήσεις ανά κατηγορία

2. **Πίνακας Αισθητήρων:**
   - Στήλες: Device ID, Όνομα, Τύπος (κατηγορίες ως badges)
   - Κλικ σε γραμμή → πλοήγηση στο `/history/{sensorId}`

3. **Γραφήματα (2 στήλες):**
   - **Κατανομή Αισθητήρων** — PieChart (donut) ανά κατηγορία
   - **Ζωντανή Ροή** — LineChart θερμοκρασίας & υγρασίας (τελευταίες 15 μετρήσεις)

#### History (`pages/History.jsx`)

**Auto-refresh:** Κάθε 10 δευτερόλεπτα

**Δομή:**

1. **Επιλογή Αισθητήρα:** Dropdown + εμφάνιση μεταδεδομένων (Device ID, Περιγραφή, Κατηγορίες)

2. **Γράφημα Χρονοσειράς:** ResponsiveContainer (responsive ύψος, χωρίς scroll)
   - Γραμμή Θερμοκρασίας (κόκκινο) + Γραμμή Υγρασίας (πράσινο)
   - Κλικ στο legend → εμφάνιση/απόκρυψη γραμμής
   - Tooltip με ακριβείς τιμές

3. **Φίλτρα Χρόνου:**
   - Τελευταία Ώρα / Τελευταία Μέρα / Τελευταίος Μήνας / Προσαρμοσμένο εύρος
   - Floating calendar date pickers για custom εύρος

4. **Ομαδοποίηση Δεδομένων:**
   - Μήνας ή custom εύρος > 2 ημερών → ομαδοποίηση ανά ημέρα (μέσος όρος)
   - Ώρα/Μέρα → εμφάνιση ξεχωριστών μετρήσεων

#### Admin (`pages/Admin.jsx`)

**Layout:** Δύο tabs: «Διαχείριση Αισθητήρων» και «Διαχείριση Χρηστών»

**Διαχείριση Αισθητήρων:**
- Φόρμα: Device ID, Όνομα, Περιγραφή + checkboxes κατηγοριών (δυναμικά από ΒΔ)
- Πίνακας: κάθε αισθητήρας ως row με κουμπιά Επεξεργασία / Διαγραφή
- Η φόρμα εναλλάσσεται μεταξύ «Προσθήκη» και «Επεξεργασία» βάσει `sensorForm.id`

**Διαχείριση Χρηστών:**
- Φόρμα: Username, Password + Ονοματεπώνυμο, Email, Ρόλος (dropdown)
- Username disabled κατά την επεξεργασία
- Password κενό κατά την επεξεργασία = χωρίς αλλαγή
- Πίνακας: Username, Ονοματεπώνυμο, Email, Ρόλος (badge), Ενέργειες

**Πρόσβαση:** Μόνο χρήστες με role `admin`. Αν δεν είναι admin: μήνυμα σφάλματος.

**Σύνδεση με Sidebar:** Κλικ σε χρήστη από τη λίστα ενεργών χρηστών → αυτόματο άνοιγμα tab «Χρήστες» με προ-φορτωμένα στοιχεία (μέσω `useLocation` + `location.state`).

### 6.5. API Client (`api/api.js`)

**Axios Instance:**
- `baseURL`: `http://localhost:5000/api`

**Request Interceptor:**
- Προσθέτει αυτόματα `Authorization: Bearer {token}` σε κάθε request (αν υπάρχει token στο `localStorage`)

**Response Interceptor:**
- Αν λάβει `401` ή `403` (και δεν είμαστε ήδη στο `/login`):
  - Αφαιρεί token από `localStorage`
  - Redirect στο `/login`
- Εξασφαλίζει αυτόματη αποσύνδεση αν λήξει το JWT token

### 6.6. AuthContext (`contexts/AuthContext.jsx`)

| Property / Method | Τύπος | Περιγραφή |
|---|---|---|
| `user` | Object / null | Δεδομένα χρήστη (id, username, role, full_name) |
| `loading` | boolean | True κατά τον αρχικό έλεγχο token |
| `login(username, password)` | async function | POST `/auth/login`, αποθηκεύει token, ενημερώνει state |
| `logout()` | function | Αφαιρεί token, θέτει user σε null |

**Κατά την εκκίνηση:** Ελέγχει αν υπάρχει `iot_token` στο `localStorage` → GET `/auth/me` → ανακτά τα στοιχεία χρήστη. Δεν εμφανίζει το UI μέχρι να ολοκληρωθεί ο έλεγχος (`!loading && children`).

---

## 7. Προσομοιωτής Αισθητήρα

**Αρχείο:** `backend/sensor_simulator.js`

### Σκοπός

Αντικαθιστά ένα πραγματικό IoT device (π.χ. ESP32) για σκοπούς δοκιμής. Στέλνει περιοδικά HTTP POST requests στο webhook endpoint του backend με τιμές θερμοκρασίας και υγρασίας.

### Πώς λειτουργεί

1. **Αρχικές τιμές:** Θερμοκρασία 24.0°C, Υγρασία 45.0%
2. **Κάθε 5 δευτερόλεπτα:**
   - Τυχαία μεταβολή θερμοκρασίας: ±0.5°C
   - Τυχαία μεταβολή υγρασίας: ±2%
   - Περιορισμός εντός ορίων: 15-35°C (θερμοκρασία), 30-70% (υγρασία)
   - Στρογγυλοποίηση σε 1 δεκαδικό
3. **HTTP POST** στο `http://localhost:5000/api/measurements/webhook`
4. **Logging:** Εκτύπωση αποτελέσματος στο terminal

### Ρυθμίσεις

| Σταθερά | Τιμή | Περιγραφή |
|---|---|---|
| `API_URL` | `http://localhost:5000/api/measurements/webhook` | Webhook endpoint |
| `DEVICE_ID` | `ESP32_C6_NODE` | Πρέπει να υπάρχει στη ΒΔ |
| `API_KEY` | `iot_secret_key_2026` | Πρέπει να ταιριάζει με server.js |
| `INTERVAL_MS` | `5000` (5 sec) | Συχνότητα αποστολής |

### Εκκίνηση
```bash
cd backend
node sensor_simulator.js
```

---

## 8. Σύστημα Αυθεντικοποίησης & Εξουσιοδότησης

### Ροή Αυθεντικοποίησης

```
┌──────────────────┐     POST /api/auth/login      ┌──────────────────┐
│   Frontend       │ ──────────────────────────→    │   Backend        │
│   (Login.jsx)    │     {username, password}       │   (server.js)    │
│                  │                                │                  │
│                  │  ←──────────────────────────   │  1. bcrypt.      │
│                  │     {token, user}              │     compare()    │
│                  │                                │  2. jwt.sign()   │
│   localStorage   │                                └──────────────────┘
│   .setItem(      │
│   'iot_token',   │
│    token)        │
│                  │
│   Κάθε request:  │
│   Authorization: │
│   Bearer <token> │
└──────────────────┘
```

### Μέτρα Ασφαλείας

| Μέτρο | Υλοποίηση |
|---|---|
| Κρυπτογράφηση κωδικών | `bcrypt` με 10 salt rounds |
| JWT Token | Λήξη μετά από 24 ώρες |
| JWT Secret | Hardcoded string (σε production θα ήταν σε `.env`) |
| Webhook API Key | Στατικό κλειδί `iot_secret_key_2026` |
| RBAC | Middleware `requireAdmin` ελέγχει ρόλο πριν από κάθε admin endpoint |
| Auto-logout | Response interceptor αφαιρεί token σε 401/403 |
| Token persistence | `localStorage` key: `iot_token` |

---

## 9. Οδηγίες Εγκατάστασης & Εκκίνησης

### Προαπαιτούμενα
- **Node.js** (v18+)
- **npm** (συνοδεύει το Node.js)

### Γρήγορη Εκκίνηση (Windows)

1. Εγκατάσταση εξαρτήσεων (μόνο την πρώτη φορά):
```bash
cd backend && npm install
cd ../frontend && npm install
```

2. Εκκίνηση:
```
Διπλό κλικ στο start_app.bat
```
Αυτό ανοίγει δύο CMD παράθυρα: ένα για το backend, ένα για το frontend.

### Χειροκίνητη Εκκίνηση

**Terminal 1 — Backend:**
```bash
cd backend
npm install          # Μόνο πρώτη φορά
node server.js       # http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm install          # Μόνο πρώτη φορά
npm run dev          # http://localhost:5173
```

**Terminal 3 — Simulator (Προαιρετικό):**
```bash
cd backend
node sensor_simulator.js   # Στέλνει δεδομένα κάθε 5 δευτερόλεπτα
```

### URLs

| Υπηρεσία | URL |
|---|---|
| Frontend (UI) | http://localhost:5173 |
| Backend API | http://localhost:5000/api |
| Webhook | http://localhost:5000/api/measurements/webhook |

---

## 10. Αρχικοί Λογαριασμοί Demo

| Username | Password | Ρόλος | Δικαιώματα |
|---|---|---|---|
| `admin` | `admin123` | Admin | Πλήρης πρόσβαση (Dashboard, Ιστορικό, Διαχείριση) |
| `user1` | `user123` | User | Dashboard & Ιστορικό μόνο (χωρίς Διαχείριση) |

---

## 11. Αρχιτεκτονικές Αποφάσεις & Παρατηρήσεις

### Γιατί SQLite και όχι MySQL/PostgreSQL
Η SQLite επιλέχθηκε γιατί είναι **serverless** — δεν απαιτεί ξεχωριστό process ή εγκατάσταση. Η βάση είναι ένα μόνο αρχείο (`iot_database.sqlite`), κατάλληλο για ακαδημαϊκή εργασία. Σε production, θα μπορούσε να αντικατασταθεί εύκολα με PostgreSQL.

### Γιατί JWT και όχι Sessions
Τα JWT tokens είναι **stateless** — ο server δεν χρειάζεται να αποθηκεύει session state. Αυτό απλοποιεί τη λογική αυθεντικοποίησης και καθιστά ευκολότερη μια μελλοντική κλιμάκωση (scale-out).

### Γιατί Axios και όχι Fetch API
Το Axios προσφέρει **interceptors** (αυτόματη προσθήκη token σε κάθε request, αυτόματο logout σε 401), ενώ με τη native Fetch θα χρειαζόταν χειροκίνητη υλοποίηση αυτών.

### Γιατί Vite και όχι Create React App (CRA)
Το Vite είναι σημαντικά ταχύτερο τόσο στο development (Hot Module Replacement) όσο και στο build. Το CRA θεωρείται πλέον deprecated.

### React Context αντί Redux
Για μια εφαρμογή αυτής της κλίμακας, το React Context (AuthContext) αρκεί πλήρως για state management. Η χρήση Redux θα πρόσθετε περιττή πολυπλοκότητα.

### Design: Glassmorphism Light Theme
Επιλέχθηκε ένα σύγχρονο glassmorphism design σε light theme με ημιδιαφανή panels, soft shadows και αποχρώσεις μπλε. Αυτό δίνει μια καθαρή, επαγγελματική αίσθηση κατάλληλη για IoT dashboard.

---

## 12. Δυσκολίες & Αντιμετώπιση

### Σχεσιακό Μοντέλο Many-to-Many
Η υλοποίηση της σχέσης Many-to-Many μεταξύ αισθητήρων και κατηγοριών απαίτησε τον ενδιάμεσο πίνακα `sensor_categories`. Η ανάκτηση δεδομένων με `GROUP_CONCAT` και η μετατροπή σε arrays στο JavaScript ήταν μια ενδιαφέρουσα πρόκληση.

### JWT Token Expiration
Αρχικά, η εφαρμογή δεν διαχειριζόταν σωστά τη λήξη token. Η λύση ήταν η προσθήκη response interceptor στο Axios που εντοπίζει 401/403 responses και κάνει αυτόματο logout.

### Real-time Updates χωρίς WebSockets
Η εκφώνηση δεν απαιτούσε WebSockets. Αντ' αυτού, χρησιμοποιήθηκε **polling** με `setInterval` (5 sec στο Dashboard, 10 sec στο History). Αν και λιγότερο αποδοτικό από WebSockets, είναι απλούστερο στην υλοποίηση και αρκετό για αυτή τη χρήση.

### Responsive Γράφημα Ιστορικού
Το γράφημα στη σελίδα Ιστορικού αρχικά είχε σταθερό ύψος (400px) που δημιουργούσε scroll. Η λύση ήταν η χρήση `flex: 1`, `minHeight: 0` και `height="100%"` στο `ResponsiveContainer`, ώστε να γεμίζει τον διαθέσιμο χώρο.

### CORS
Η εφαρμογή τρέχει σε δύο ports (5000 backend, 5173 frontend), κάτι που απαιτεί CORS. Η χρήση `cors()` middleware στο Express το επιλύει.

### Cascade Deletes
Η χρήση `ON DELETE CASCADE` στα foreign keys εξασφαλίζει ότι η διαγραφή αισθητήρα αφαιρεί αυτόματα τις μετρήσεις και τις σχέσεις κατηγοριών, αποφεύγοντας orphan records.

---

## 13. Μελλοντικές Επεκτάσεις

Αν η εφαρμογή αναπτυσσόταν περαιτέρω, θα μπορούσαν να προστεθούν:

1. **WebSocket Integration** — Πραγματικά real-time updates αντί polling
2. **Πολυγλωσσία (i18n)** — Υποστήριξη πολλαπλών γλωσσών (ΕΛ/EN)
3. **Dark/Light Theme Toggle** — Εναλλαγή θέματος
4. **Email Notifications** — Ειδοποιήσεις σε ακραίες τιμές αισθητήρων
5. **Docker Deployment** — Containerized εγκατάσταση
6. **Environment Variables** — JWT Secret & API Key σε `.env` αρχείο
7. **Unit Testing** — Jest/Vitest tests για backend & frontend
8. **Pagination** — Σελιδοποίηση σε μεγάλους πίνακες
9. **Export CSV/PDF** — Εξαγωγή δεδομένων
10. **Περισσότερες Κατηγορίες** — Κίνηση, Φωτεινότητα, CO2 κ.λπ.

---

> **Τέλος Τεκμηρίωσης**
