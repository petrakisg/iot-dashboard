-- =====================================================
-- seed_data.sql — IoT Dashboard
-- =====================================================
-- Αρχείο εξαγωγής δομής πινάκων (schema) και αρχικών
-- δεδομένων (seed data) για τη βάση SQLite.
--
-- Μάθημα: Ανάπτυξη Εφαρμογών Ιστού και Βάσεων Δεδομένων
-- Εξάμηνο: 8ο — ΑΜ: 2814
--
-- Εκτέλεση (χειροκίνητη δημιουργία βάσης):
--   sqlite3 iot_database.sqlite < seed_data.sql
--
-- ΣΗΜΕΙΩΣΗ: Η εφαρμογή δημιουργεί αυτόματα τους πίνακες
--           και τα αρχικά δεδομένα μέσω του database.js.
--           Αυτό το αρχείο παρέχεται ως αναφορά σχήματος
--           και για χειροκίνητη αποκατάσταση (manual setup).
-- =====================================================


-- Ενεργοποίηση ξένων κλειδιών (απαιτείται σε SQLite)
PRAGMA foreign_keys = ON;


-- =====================================================
-- ΔΟΜΗ ΠΙΝΑΚΩΝ (SCHEMA)
-- =====================================================


-- -----------------------------------------------------
-- 1. Πίνακας Χρηστών (users)
-- -----------------------------------------------------
-- Αποθηκεύει τους χρήστες του συστήματος.
-- Κάθε χρήστης έχει μοναδικό username και email.
-- Ο κωδικός αποθηκεύεται κρυπτογραφημένος (bcrypt, 10 salt rounds).
-- Ο ρόλος (role) ελέγχεται μέσω CHECK constraint: 'admin' ή 'user'.
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,           -- bcrypt hash (ΟΧΙ plaintext)
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin', 'user'))
);


-- -----------------------------------------------------
-- 2. Πίνακας Κατηγοριών Μετρήσεων (categories)
-- -----------------------------------------------------
-- Ορίζει τους τύπους μετρήσεων που υποστηρίζει το σύστημα.
-- Τρέχοντες τύποι: Θερμοκρασία, Υγρασία.
-- Νέες κατηγορίες μπορούν να προστεθούν χωρίς αλλαγή κώδικα.
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL
);


-- -----------------------------------------------------
-- 3. Πίνακας Αισθητήρων (sensors)
-- -----------------------------------------------------
-- Κάθε αισθητήρας αντιπροσωπεύει μια φυσική IoT συσκευή.
-- Το device_id είναι μοναδικό και χρησιμοποιείται για
-- αναγνώριση κατά την αποστολή δεδομένων (webhook).
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS sensors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    device_id TEXT UNIQUE NOT NULL,   -- π.χ. 'ESP32_C6_NODE'
    name TEXT NOT NULL,
    description TEXT
);


-- -----------------------------------------------------
-- 4. Πίνακας Σύνδεσης Αισθητήρων-Κατηγοριών (sensor_categories)
-- -----------------------------------------------------
-- Υλοποιεί σχέση Many-to-Many μεταξύ αισθητήρων και κατηγοριών.
-- Ένας αισθητήρας μπορεί να μετράει πολλές κατηγορίες (π.χ.
-- ο ίδιος ESP32 μετράει θερμοκρασία ΚΑΙ υγρασία).
-- ON DELETE CASCADE: αν διαγραφεί ο αισθητήρας ή η κατηγορία,
-- οι αντίστοιχες εγγραφές σε αυτόν τον πίνακα διαγράφονται αυτόματα.
-- Σύνθετο πρωτεύον κλειδί: (sensor_id, category_id)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS sensor_categories (
    sensor_id INTEGER NOT NULL,
    category_id INTEGER NOT NULL,
    PRIMARY KEY (sensor_id, category_id),
    FOREIGN KEY (sensor_id) REFERENCES sensors(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);


-- -----------------------------------------------------
-- 5. Πίνακας Μετρήσεων (measurements)
-- -----------------------------------------------------
-- Αποθηκεύει το ιστορικό μετρήσεων κάθε αισθητήρα.
-- Κάθε εγγραφή περιέχει:
--   - sensor_id: ποιος αισθητήρας έκανε τη μέτρηση
--   - category_id: τι τύπο μέτρησης (θερμοκρασία, υγρασία)
--   - value: η αριθμητική τιμή (π.χ. 24.5)
--   - timestamp: πότε καταγράφηκε (ISO 8601, default = τρέχουσα ώρα)
-- ON DELETE CASCADE: αν διαγραφεί ο αισθητήρας, διαγράφονται
-- αυτόματα και όλες οι μετρήσεις του.
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS measurements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sensor_id INTEGER NOT NULL,
    category_id INTEGER NOT NULL,
    value REAL NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sensor_id) REFERENCES sensors(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);


-- =====================================================
-- ΑΡΧΙΚΑ ΔΕΔΟΜΕΝΑ (SEED DATA)
-- =====================================================
-- Τα παρακάτω δεδομένα δημιουργούν ένα λειτουργικό demo
-- περιβάλλον για δοκιμή της εφαρμογής.
-- =====================================================


-- -----------------------------------------------------
-- Κατηγορίες μετρήσεων
-- id=1: Θερμοκρασία (σε °C)
-- id=2: Υγρασία (σε %)
-- -----------------------------------------------------
INSERT OR IGNORE INTO categories (name) VALUES ('Θερμοκρασία');
INSERT OR IGNORE INTO categories (name) VALUES ('Υγρασία');


-- -----------------------------------------------------
-- Χρήστες
-- Οι κωδικοί αποθηκεύονται ως bcrypt hashes (10 salt rounds).
-- Σε runtime, η database.js τους δημιουργεί δυναμικά.
-- Εδώ παρέχονται pre-computed hashes για χειροκίνητη εισαγωγή.
-- -----------------------------------------------------

-- Χρήστης 1: admin / admin123 (ρόλος: admin — πλήρη δικαιώματα)
INSERT OR IGNORE INTO users (username, password, full_name, email, role)
VALUES (
    'admin',
    '$2b$10$lumfzb8LntsyO9fDmtLCp.UppP7M/gllMHz5AgOYnBraornQJIQhG',
    'Διαχειριστής Συστήματος',
    'admin@iot.local',
    'admin'
);

-- Χρήστης 2: user1 / user123 (ρόλος: user — μόνο ανάγνωση)
INSERT OR IGNORE INTO users (username, password, full_name, email, role)
VALUES (
    'user1',
    '$2b$10$UE/jo6xShxfOl.XIFdsMMeG/ObSjVh1RqG96WPT3xR8zVnlXhMB.u',
    'Απλός Χρήστης',
    'user1@iot.local',
    'user'
);


-- -----------------------------------------------------
-- Αισθητήρας: Κεντρικός (ESP32-C6)
-- Προσομοιώνει αισθητήρα μικροελεγκτή ESP32-C6
-- που μετράει θερμοκρασία και υγρασία περιβάλλοντος.
-- Το device_id ('ESP32_C6_NODE') χρησιμοποιείται από
-- τον sensor_simulator.js για αποστολή δεδομένων.
-- -----------------------------------------------------
INSERT OR IGNORE INTO sensors (device_id, name, description)
VALUES (
    'ESP32_C6_NODE',
    'Κεντρικός Αισθητήρας Περιβάλλοντος',
    'Μετράει θερμοκρασία και υγρασία'
);


-- -----------------------------------------------------
-- Σύνδεση αισθητήρα με κατηγορίες (Many-to-Many)
-- Ο ESP32 (sensor_id=1) μετράει:
--   - Θερμοκρασία (category_id=1)
--   - Υγρασία (category_id=2)
-- -----------------------------------------------------
INSERT OR IGNORE INTO sensor_categories (sensor_id, category_id) VALUES (1, 1);
INSERT OR IGNORE INTO sensor_categories (sensor_id, category_id) VALUES (1, 2);


-- -----------------------------------------------------
-- Δοκιμαστικές μετρήσεις (10 ζεύγη θερμοκρασίας/υγρασίας)
-- Μία μέτρηση ανά ώρα, με ρεαλιστικές τιμές:
--   - Θερμοκρασία: 21.2°C – 27.8°C
--   - Υγρασία: 41.5% – 58.3%
-- Χρονικό εύρος: 10 ώρες πίσω (ωριαία βήματα)
-- -----------------------------------------------------

-- Ώρα -10: 29/05/2026 00:00
INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (1, 1, 23.4, '2026-05-29T00:00:00Z');
INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (1, 2, 52.1, '2026-05-29T00:00:00Z');

-- Ώρα -9: 29/05/2026 01:00
INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (1, 1, 22.8, '2026-05-29T01:00:00Z');
INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (1, 2, 54.3, '2026-05-29T01:00:00Z');

-- Ώρα -8: 29/05/2026 02:00
INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (1, 1, 21.2, '2026-05-29T02:00:00Z');
INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (1, 2, 56.7, '2026-05-29T02:00:00Z');

-- Ώρα -7: 29/05/2026 03:00
INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (1, 1, 21.5, '2026-05-29T03:00:00Z');
INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (1, 2, 58.3, '2026-05-29T03:00:00Z');

-- Ώρα -6: 29/05/2026 04:00
INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (1, 1, 22.1, '2026-05-29T04:00:00Z');
INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (1, 2, 55.9, '2026-05-29T04:00:00Z');

-- Ώρα -5: 29/05/2026 05:00
INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (1, 1, 23.7, '2026-05-29T05:00:00Z');
INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (1, 2, 51.2, '2026-05-29T05:00:00Z');

-- Ώρα -4: 29/05/2026 06:00
INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (1, 1, 24.5, '2026-05-29T06:00:00Z');
INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (1, 2, 48.6, '2026-05-29T06:00:00Z');

-- Ώρα -3: 29/05/2026 07:00
INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (1, 1, 25.9, '2026-05-29T07:00:00Z');
INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (1, 2, 45.3, '2026-05-29T07:00:00Z');

-- Ώρα -2: 29/05/2026 08:00
INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (1, 1, 27.1, '2026-05-29T08:00:00Z');
INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (1, 2, 43.8, '2026-05-29T08:00:00Z');

-- Ώρα -1: 29/05/2026 09:00
INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (1, 1, 27.8, '2026-05-29T09:00:00Z');
INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (1, 2, 41.5, '2026-05-29T09:00:00Z');


-- =====================================================
-- ΤΕΛΟΣ ΑΡΧΕΙΟΥ seed_data.sql
-- =====================================================
-- Σύνοψη εγγραφών:
--   - 2 κατηγορίες (Θερμοκρασία, Υγρασία)
--   - 2 χρήστες (admin, user1)
--   - 1 αισθητήρας (ESP32_C6_NODE)
--   - 2 συνδέσεις αισθητήρα-κατηγοριών
--   - 20 μετρήσεις (10 θερμοκρασίας + 10 υγρασίας)
-- =====================================================
