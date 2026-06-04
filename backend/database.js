/**
 * database.js
 * 
 * Αρχείο αρχικοποίησης της βάσης δεδομένων SQLite.
 * Δημιουργεί τους πίνακες (αν δεν υπάρχουν) και εισάγει αρχικά δεδομένα (seed data).
 * 
 * Πίνακες:
 *   - users: Χρήστες του συστήματος (admin ή user)
 *   - categories: Κατηγορίες μετρήσεων (Θερμοκρασία, Υγρασία)
 *   - sensors: Αισθητήρες IoT
 *   - sensor_categories: Σύνδεση αισθητήρων με κατηγορίες (Many-to-Many)
 *   - measurements: Ιστορικό μετρήσεων αισθητήρων
 * 
 * Χρησιμοποιεί: sqlite3, bcrypt
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcrypt');

// Ορισμός του path της βάσης δεδομένων (στον ίδιο φάκελο με αυτό το αρχείο)
const dbPath = path.resolve(__dirname, 'iot_database.sqlite');

// Δημιουργία σύνδεσης με τη βάση - αν δεν υπάρχει το αρχείο, δημιουργείται αυτόματα
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Σφάλμα κατά τη σύνδεση με τη βάση δεδομένων:', err.message);
    } else {
        console.log('Επιτυχής σύνδεση στη βάση δεδομένων SQLite.');
        // Μετά τη σύνδεση, αρχικοποιούμε τους πίνακες
        initDb();
    }
});

/**
 * initDb()
 * Δημιουργεί όλους τους πίνακες της βάσης με CREATE TABLE IF NOT EXISTS.
 * Χρησιμοποιεί db.serialize() ώστε οι εντολές να εκτελούνται σειριακά.
 */
function initDb() {
    db.serialize(() => {

        // =====================================================
        // 1. Πίνακας Χρηστών (users)
        // Αποθηκεύει τα στοιχεία χρηστών (username, hashed password, email, role)
        // Ο ρόλος (role) μπορεί να είναι 'admin' ή 'user'
        // =====================================================
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            full_name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('admin', 'user'))
        )`);

        // =====================================================
        // 2. Πίνακας Κατηγοριών Μετρήσεων (categories)
        // Περιέχει τις διαθέσιμες κατηγορίες: Θερμοκρασία, Υγρασία
        // =====================================================
        db.run(`CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL
        )`);

        // =====================================================
        // 3. Πίνακας Αισθητήρων (sensors)
        // Κάθε αισθητήρας έχει μοναδικό device_id, όνομα και περιγραφή
        // =====================================================
        db.run(`CREATE TABLE IF NOT EXISTS sensors (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            device_id TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            description TEXT
        )`);

        // =====================================================
        // 4. Πίνακας Σύνδεσης Αισθητήρων-Κατηγοριών (sensor_categories)
        // Σχέση Many-to-Many: ένας αισθητήρας μπορεί να μετράει πολλές κατηγορίες
        // ON DELETE CASCADE: αν διαγραφεί ο αισθητήρας, διαγράφονται και οι σχέσεις
        // =====================================================
        db.run(`CREATE TABLE IF NOT EXISTS sensor_categories (
            sensor_id INTEGER NOT NULL,
            category_id INTEGER NOT NULL,
            PRIMARY KEY (sensor_id, category_id),
            FOREIGN KEY (sensor_id) REFERENCES sensors(id) ON DELETE CASCADE,
            FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
        )`);

        // =====================================================
        // 5. Πίνακας Μετρήσεων (measurements)
        // Αποθηκεύει το ιστορικό μετρήσεων κάθε αισθητήρα
        // Κάθε μέτρηση συνδέεται με αισθητήρα και κατηγορία
        // =====================================================
        db.run(`CREATE TABLE IF NOT EXISTS measurements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sensor_id INTEGER NOT NULL,
            category_id INTEGER NOT NULL,
            value REAL NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (sensor_id) REFERENCES sensors(id) ON DELETE CASCADE,
            FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
        )`);

        // Μετά τη δημιουργία πινάκων, εισαγωγή αρχικών δεδομένων
        seedData();
    });
}

/**
 * seedData()
 * Εισάγει τα αρχικά δεδομένα στη βάση (αν δεν υπάρχουν ήδη).
 * Δημιουργεί κατηγορίες, χρήστες, αισθητήρες και δοκιμαστικές μετρήσεις.
 */
function seedData() {

    // --- Κατηγορίες μετρήσεων ---
    // Η εκφώνηση ζητάει δύο κατηγορίες: Θερμοκρασία και Υγρασία
    const categories = ['Θερμοκρασία', 'Υγρασία'];
    categories.forEach(cat => {
        // INSERT OR IGNORE: αν η κατηγορία υπάρχει ήδη, δεν κάνει τίποτα
        db.run(`INSERT OR IGNORE INTO categories (name) VALUES (?)`, [cat]);
    });

    // --- Αρχικός Admin χρήστης ---
    // Ελέγχουμε αν υπάρχει ήδη ο χρήστης 'admin'
    db.get(`SELECT * FROM users WHERE username = ?`, ['admin'], async (err, row) => {
        if (!row) {
            // Hash του κωδικού με bcrypt (10 rounds)
            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash('admin123', saltRounds);
            db.run(`INSERT INTO users (username, password, full_name, email, role) VALUES (?, ?, ?, ?, ?)`,
                ['admin', hashedPassword, 'Διαχειριστής Συστήματος', 'admin@iot.local', 'admin']);
            console.log('Δημιουργήθηκε ο αρχικός χρήστης admin / admin123');
        }
    });

    // --- Αρχικός Απλός Χρήστης ---
    db.get(`SELECT * FROM users WHERE username = ?`, ['user1'], async (err, row) => {
        if (!row) {
            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash('user123', saltRounds);
            db.run(`INSERT INTO users (username, password, full_name, email, role) VALUES (?, ?, ?, ?, ?)`,
                ['user1', hashedPassword, 'Απλός Χρήστης', 'user1@iot.local', 'user']);
            console.log('Δημιουργήθηκε ο αρχικός χρήστης user1 / user123');
        }
    });

    // --- Αρχικός Αισθητήρας με δοκιμαστικές μετρήσεις ---
    db.get(`SELECT * FROM sensors WHERE device_id = ?`, ['ESP32_C6_NODE'], (err, row) => {
        if (!row) {
            db.run(`INSERT INTO sensors (device_id, name, description) VALUES (?, ?, ?)`,
                ['ESP32_C6_NODE', 'Κεντρικός Αισθητήρας Περιβάλλοντος', 'Μετράει θερμοκρασία και υγρασία'], function(err) {
                    if (!err) {
                        const sensorId = this.lastID;

                        // Σύνδεση με κατηγορίες: Θερμοκρασία (id=1) και Υγρασία (id=2)
                        db.run(`INSERT INTO sensor_categories (sensor_id, category_id) VALUES (?, ?)`, [sensorId, 1]);
                        db.run(`INSERT INTO sensor_categories (sensor_id, category_id) VALUES (?, ?)`, [sensorId, 2]);

                        // Δημιουργία 10 δοκιμαστικών μετρήσεων (μία ανά ώρα)
                        const now = new Date();
                        for (let i = 0; i < 10; i++) {
                            // Κάθε μέτρηση είναι i ώρες πίσω από τώρα
                            const pastTime = new Date(now.getTime() - i * 3600000).toISOString();
                            // Τυχαίες τιμές θερμοκρασίας (20-30°C) και υγρασίας (40-60%)
                            const tempVal = 20 + Math.random() * 10;
                            const humVal = 40 + Math.random() * 20;
                            db.run(`INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (?, ?, ?, ?)`, [sensorId, 1, tempVal, pastTime]);
                            db.run(`INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (?, ?, ?, ?)`, [sensorId, 2, humVal, pastTime]);
                        }
                        console.log('Δημιουργήθηκε ο αρχικός αισθητήρας με δοκιμαστικά δεδομένα.');
                    }
            });
        }
    });
}

// Εξαγωγή του αντικειμένου db για χρήση από τα υπόλοιπα αρχεία (server.js)
module.exports = db;
