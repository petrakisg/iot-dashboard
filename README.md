# IoT Dashboard - Εργασία Εξαμήνου

**Μάθημα:** Ανάπτυξη Εφαρμογών Ιστού και Βάσεων Δεδομένων  
**Εξάμηνο:** 8ο -    Πληροφορικής & Τηλεπικοινωνιών, Πανεπιστήμιο Ιωαννίνων  
**Αριθμός Μητρώου:** 2814  

---

## Περιγραφή

Full-stack web εφαρμογή για τη διαχείριση και παρακολούθηση αισθητήρων IoT.  
Περιλαμβάνει REST API (Node.js/Express), React frontend (Vite) και SQLite βάση δεδομένων.

**Κύρια χαρακτηριστικά:**
- Αυθεντικοποίηση JWT με ρόλους (admin/user)
- Dashboard με real-time ανανέωση, κάρτες σύνοψης και γραφήματα
- Ιστορικό μετρήσεων με γράφημα χρονοσειράς και φίλτρα χρόνου
- CRUD αισθητήρων & χρηστών (μόνο admin)
- Webhook endpoint για εξωτερικούς αισθητήρες (π.χ. ESP32)
- Προσομοιωτής αισθητήρα για δοκιμές

---

## Γρήγορη Εκκίνηση

### Προαπαιτούμενα
- [Node.js](https://nodejs.org/) (v18+)

### Εγκατάσταση (μόνο πρώτη φορά)
```bash
cd backend && npm install
cd ../frontend && npm install
```

### Εκκίνηση (Windows)
```
Διπλό κλικ στο start_app.bat
```

### Χειροκίνητη Εκκίνηση
```bash
# Terminal 1 — Backend (http://localhost:5000)
cd backend
node server.js

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm run dev

# Terminal 3 — Simulator (προαιρετικό)
cd backend
node sensor_simulator.js
```

---

## Προσομοιωτής Αισθητήρα (Sensor Simulator)

Για να δοκιμάσετε την εφαρμογή με "ζωντανά" δεδομένα χωρίς να χρειάζεστε πραγματική συσκευή IoT (π.χ. ESP32), μπορείτε να τρέξετε τον ενσωματωμένο προσομοιωτή (βρίσκεται στο αρχείο `backend/sensor_simulator.js`).

**Πώς να τον ξεκινήσετε:**
Ανοίξτε ένα νέο τερματικό και τρέξτε:
```bash
cd backend
node sensor_simulator.js
```

**Τι ακριβώς κάνει:**
- Στέλνει αυτόματα νέες, ρεαλιστικές μετρήσεις (Θερμοκρασία ±0.5°C, Υγρασία ±2%) στο backend **κάθε 5 δευτερόλεπτα**.
- Αν έχετε ανοιχτό το Dashboard της εφαρμογής, θα βλέπετε τα δεδομένα και τα γραφήματα να ανανεώνονται **ζωντανά**, προσομοιώνοντας τέλεια μια πραγματική συσκευή.

---

## Λογαριασμοί Demo

| Username | Password | Ρόλος |
|---|---|---|
| `admin` | `admin123` | Admin (πλήρης πρόσβαση) |
| `user1` | `user123` | User (Dashboard & Ιστορικό) |

---

## Τεχνολογίες

| Κατηγορία | Τεχνολογία |
|---|---|
| Backend | Node.js, Express.js, SQLite3, JWT, bcrypt |
| Frontend | React 19, Vite, Recharts, Axios, Lucide Icons |
| Database | SQLite (file-based) |

---

## Δομή Project

```
assignment_2814/
├── DOCUMENTATION.md      # Πλήρης τεκμηρίωση
├── README.md             # Αυτό το αρχείο
├── start_app.bat         # Script εκκίνησης (Windows)
├── seed_data.sql         # SQL schema & seed data
├── backend/              # REST API Server
│   ├── server.js         # Express API endpoints
│   ├── database.js       # SQLite αρχικοποίηση
│   └── sensor_simulator.js
└── frontend/             # React SPA
    └── src/
        ├── App.jsx       # Routing & Layout
        ├── pages/        # Dashboard, History, Admin, Login
        ├── components/   # Sidebar, Header
        ├── contexts/     # AuthContext
        └── api/          # Axios client
```

---

## Screenshots (Εικόνες Εφαρμογής)

### 1. Κεντρικός Πίνακας Ελέγχου (Dashboard)
![Dashboard](screenshots/dashboard.png)

### 2. Ιστορικό Μετρήσεων (Γράφημα)
![Ιστορικό](screenshots/history.png)

### 3. Διαχείριση Συστήματος - Αισθητήρες (Admin)
![Διαχείριση Αισθητήρων](screenshots/admin_sensors.png)

### 4. Διαχείριση Συστήματος - Χρήστες (Admin)
![Διαχείριση Χρηστών](screenshots/admin_users.png)

### 5. Σελίδα Σύνδεσης (Login)
![Σελίδα Σύνδεσης](screenshots/login.png)

---

## Περισσότερα

Για αναλυτική τεκμηρίωση (ΒΔ, API endpoints, αρχιτεκτονικές αποφάσεις, δυσκολίες), δείτε το αρχείο **[DOCUMENTATION.md](DOCUMENTATION.md)**.

---

## Άδεια Χρήσης & Πνευματικά Δικαιώματα

Το παρόν έργο αποτελεί ακαδημαϊκή εργασία του τμήματος Πληροφορικής & Τηλεπικοινωνιών του Πανεπιστημίου Ιωαννίνων. 
Ο πηγαίος κώδικας διατίθεται υπό την άδεια ανοιχτού κώδικα **[MIT License](LICENSE)**.

**Copyright (c) 2026 - Πετράκης Γεώργιος (ΑΜ: 2814)**

Επιτρέπεται ελεύθερα σε οποιοδήποτε πρόσωπο αποκτά αντίγραφο αυτού του λογισμικού, να το χρησιμοποιεί, να το τροποποιεί και να το διανέμει, υπό την προϋπόθεση ότι συμπεριλαμβάνεται η παραπάνω ειδοποίηση πνευματικών δικαιωμάτων.

