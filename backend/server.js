/**
 * server.js
 * 
 * Κεντρικό αρχείο του Express.js backend server.
 * Παρέχει REST API endpoints για:
 *   - Αυθεντικοποίηση (Login, Token verification)
 *   - CRUD Χρηστών (μόνο admin)
 *   - CRUD Αισθητήρων (μόνο admin)
 *   - Ανάκτηση μετρήσεων
 *   - Στατιστικά Dashboard
 *   - Webhook endpoint για αυτοματοποιημένη εισαγωγή μετρήσεων (Bonus)
 * 
 * Τεχνολογίες: Express.js, JWT, bcrypt, SQLite3
 * Port: 5000
 */

const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const db = require('./database');

// Δημιουργία Express εφαρμογής
const app = express();
const PORT = 5000;

// Μυστικό κλειδί για την υπογραφή/επαλήθευση JWT tokens
const JWT_SECRET = 'super_secret_iot_key_for_assignment_2026';

// Middleware: Επιτρέπουμε CORS (Cross-Origin Resource Sharing) για επικοινωνία frontend-backend
app.use(cors());
// Middleware: Αυτόματο parsing JSON body σε κάθε request
app.use(express.json());


// =========================================================================
// MIDDLEWARES ΑΥΘΕΝΤΙΚΟΠΟΙΗΣΗΣ
// =========================================================================

/**
 * authenticateToken - Middleware ελέγχου JWT
 * 
 * Ελέγχει αν το request περιέχει έγκυρο JWT token στο header Authorization.
 * Αν ναι, αποκωδικοποιεί τα στοιχεία χρήστη και τα αποθηκεύει στο req.user.
 * Αν όχι, επιστρέφει 401 (Unauthorized) ή 403 (Forbidden).
 * 
 * Χρήση: Σε όλα τα endpoints που απαιτούν σύνδεση χρήστη.
 */
function authenticateToken(req, res, next) {
    // Ανάκτηση του token από το header "Authorization: Bearer <token>"
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    // Αν δεν υπάρχει token, ο χρήστης δεν είναι συνδεδεμένος
    if (!token) return res.status(401).json({ error: 'Μη εξουσιοδοτημένη πρόσβαση (Δεν βρέθηκε token)' });

    // Επαλήθευση του token με το μυστικό κλειδί
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Μη έγκυρο token' });
        // Αποθήκευση στοιχείων χρήστη στο request για χρήση στα επόμενα middleware
        req.user = user;
        next();
    });
}

/**
 * requireAdmin - Middleware ελέγχου ρόλου διαχειριστή
 * 
 * Ελέγχει αν ο συνδεδεμένος χρήστης έχει role='admin'.
 * Πρέπει να χρησιμοποιείται ΜΕΤΑ το authenticateToken.
 * 
 * Χρήση: Σε endpoints που απαιτούν δικαιώματα admin (CRUD αισθητήρων/χρηστών).
 */
function requireAdmin(req, res, next) {
    if (req.user && req.user.role === 'admin') {
        next(); // Ο χρήστης είναι admin, συνέχεια
    } else {
        res.status(403).json({ error: 'Απαγορεύεται η πρόσβαση. Απαιτούνται δικαιώματα διαχειριστή.' });
    }
}


// =========================================================================
// AUTHENTICATION ROUTES - Σύνδεση & Επαλήθευση Χρήστη
// =========================================================================

/**
 * POST /api/auth/login
 * 
 * Σύνδεση χρήστη: δέχεται username/password, επιστρέφει JWT token.
 * Body: { username, password }
 * Response: { token, user: { id, username, full_name, role } }
 */
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;

    // Αναζήτηση χρήστη στη βάση
    db.get('SELECT * FROM users WHERE username = ?', [username], async (err, user) => {
        if (err) return res.status(500).json({ error: 'Σφάλμα βάσης δεδομένων' });
        if (!user) return res.status(400).json({ error: 'Ο χρήστης δεν βρέθηκε' });

        // Σύγκριση password με τον αποθηκευμένο hash (bcrypt)
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) return res.status(400).json({ error: 'Λάθος κωδικός πρόσβασης' });

        // Δημιουργία JWT token με τα στοιχεία του χρήστη (ισχύει 24 ώρες)
        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role, full_name: user.full_name },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        // Επιστροφή token και στοιχείων χρήστη
        res.json({ token, user: { id: user.id, username: user.username, full_name: user.full_name, role: user.role } });
    });
});

/**
 * GET /api/auth/me
 * 
 * Επαλήθευση τρέχοντος session: επιστρέφει τα στοιχεία του συνδεδεμένου χρήστη.
 * Χρησιμοποιείται κατά την φόρτωση της σελίδας για να ελέγξουμε αν ο χρήστης
 * είναι ακόμα συνδεδεμένος (π.χ. μετά από refresh).
 */
app.get('/api/auth/me', authenticateToken, (req, res) => {
    res.json({ user: req.user });
});


// =========================================================================
// USERS ROUTES - CRUD Χρηστών (Μόνο Admin)
// =========================================================================

/**
 * GET /api/users
 * Ανάκτηση όλων των χρηστών. Επιστρέφει id, username, full_name, email, role.
 * Ο κωδικός (password hash) ΔΕΝ επιστρέφεται για λόγους ασφαλείας.
 */
app.get('/api/users', authenticateToken, requireAdmin, (req, res) => {
    db.all('SELECT id, username, full_name, email, role FROM users', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

/**
 * POST /api/users
 * Δημιουργία νέου χρήστη. Ο κωδικός κρυπτογραφείται με bcrypt πριν αποθηκευτεί.
 * Body: { username, password, full_name, email, role }
 */
app.post('/api/users', authenticateToken, requireAdmin, async (req, res) => {
    const { username, password, full_name, email, role } = req.body;
    try {
        // Κρυπτογράφηση κωδικού με bcrypt (10 salt rounds)
        const hashedPassword = await bcrypt.hash(password, 10);
        db.run(`INSERT INTO users (username, password, full_name, email, role) VALUES (?, ?, ?, ?, ?)`,
            [username, hashedPassword, full_name, email, role], function (err) {
                if (err) return res.status(400).json({ error: 'Σφάλμα. Ίσως το username ή email υπάρχει ήδη.' });
                res.json({ id: this.lastID, username, full_name, email, role });
            });
    } catch (e) {
        res.status(500).json({ error: 'Σφάλμα διακομιστή' });
    }
});

/**
 * PUT /api/users/:id
 * Ενημέρωση υπάρχοντος χρήστη. Αν δοθεί password, ενημερώνεται και αυτό.
 * Body: { full_name, email, role, password? }
 */
app.put('/api/users/:id', authenticateToken, requireAdmin, async (req, res) => {
    const { id } = req.params;
    const { full_name, email, role, password } = req.body;

    if (password) {
        // Αν δόθηκε νέος κωδικός, κρυπτογράφηση και ενημέρωση
        const hashedPassword = await bcrypt.hash(password, 10);
        db.run(`UPDATE users SET full_name = ?, email = ?, role = ?, password = ? WHERE id = ?`,
            [full_name, email, role, hashedPassword, id], (err) => {
                if (err) return res.status(400).json({ error: err.message });
                res.json({ message: 'Ο χρήστης ενημερώθηκε επιτυχώς (μαζί με τον κωδικό)' });
            });
    } else {
        // Ενημέρωση χωρίς αλλαγή κωδικού
        db.run(`UPDATE users SET full_name = ?, email = ?, role = ? WHERE id = ?`,
            [full_name, email, role, id], (err) => {
                if (err) return res.status(400).json({ error: err.message });
                res.json({ message: 'Ο χρήστης ενημερώθηκε επιτυχώς' });
            });
    }
});

/**
 * DELETE /api/users/:id
 * Διαγραφή χρήστη βάσει ID.
 */
app.delete('/api/users/:id', authenticateToken, requireAdmin, (req, res) => {
    const { id } = req.params;
    db.run(`DELETE FROM users WHERE id = ?`, [id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Ο χρήστης διαγράφηκε' });
    });
});


// =========================================================================
// CATEGORIES ROUTE - Ανάκτηση Κατηγοριών
// =========================================================================

/**
 * GET /api/categories
 * Επιστρέφει όλες τις κατηγορίες μετρήσεων (π.χ. Θερμοκρασία, Υγρασία).
 * Χρησιμοποιείται στη φόρμα δημιουργίας αισθητήρα για δυναμική φόρτωση κατηγοριών.
 */
app.get('/api/categories', authenticateToken, (req, res) => {
    db.all('SELECT * FROM categories', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});


// =========================================================================
// SENSORS ROUTES - CRUD Αισθητήρων
// =========================================================================

/**
 * GET /api/sensors
 * Ανάκτηση όλων των αισθητήρων μαζί με τις κατηγορίες τους.
 * Χρησιμοποιεί JOIN για να φέρει τα ονόματα και IDs των κατηγοριών.
 * GROUP_CONCAT ενώνει πολλαπλές κατηγορίες σε ένα string (π.χ. "Θερμοκρασία,Υγρασία").
 */
app.get('/api/sensors', authenticateToken, (req, res) => {
    const query = `
        SELECT s.*, GROUP_CONCAT(c.name) as category_names, GROUP_CONCAT(c.id) as category_ids
        FROM sensors s
        LEFT JOIN sensor_categories sc ON s.id = sc.sensor_id
        LEFT JOIN categories c ON sc.category_id = c.id
        GROUP BY s.id
    `;
    db.all(query, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });

        // Μετατροπή των category_ids/names από string σε arrays
        const formattedRows = rows.map(r => ({
            ...r,
            category_ids: r.category_ids ? r.category_ids.split(',').map(Number) : [],
            category_names: r.category_names ? r.category_names.split(',') : []
        }));
        res.json(formattedRows);
    });
});

/**
 * POST /api/sensors
 * Δημιουργία νέου αισθητήρα. Απαιτεί τουλάχιστον μία κατηγορία.
 * Body: { device_id, name, description, category_ids: [1, 2] }
 */
app.post('/api/sensors', authenticateToken, requireAdmin, (req, res) => {
    const { device_id, name, description, category_ids } = req.body;

    // Επαλήθευση ότι έχει επιλεγεί τουλάχιστον μία κατηγορία
    if (!category_ids || category_ids.length === 0) {
        return res.status(400).json({ error: 'Πρέπει να επιλέξετε τουλάχιστον μία κατηγορία' });
    }

    // Εισαγωγή αισθητήρα στον πίνακα sensors
    db.run(`INSERT INTO sensors (device_id, name, description) VALUES (?, ?, ?)`,
        [device_id, name, description], function (err) {
            if (err) return res.status(400).json({ error: 'Το device_id υπάρχει ήδη.' });
            const sensorId = this.lastID;

            // Εισαγωγή συσχετίσεων στον πίνακα sensor_categories
            const stmt = db.prepare('INSERT INTO sensor_categories (sensor_id, category_id) VALUES (?, ?)');
            category_ids.forEach(cid => stmt.run([sensorId, cid]));
            stmt.finalize();

            res.json({ id: sensorId, device_id, name, description, message: 'Ο αισθητήρας προστέθηκε' });
        });
});

/**
 * PUT /api/sensors/:id
 * Ενημέρωση αισθητήρα. Διαγράφει τις παλιές κατηγορίες και εισάγει τις νέες.
 * Body: { device_id, name, description, category_ids: [1, 2] }
 */
app.put('/api/sensors/:id', authenticateToken, requireAdmin, (req, res) => {
    const { id } = req.params;
    const { device_id, name, description, category_ids } = req.body;

    if (!category_ids || category_ids.length === 0) {
        return res.status(400).json({ error: 'Πρέπει να επιλέξετε τουλάχιστον μία κατηγορία' });
    }

    // Ενημέρωση βασικών στοιχείων αισθητήρα
    db.run(`UPDATE sensors SET device_id = ?, name = ?, description = ? WHERE id = ?`,
        [device_id, name, description, id], (err) => {
            if (err) return res.status(400).json({ error: err.message });

            // Ενημέρωση κατηγοριών: πρώτα διαγράφουμε τις παλιές, μετά εισάγουμε τις νέες
            db.run(`DELETE FROM sensor_categories WHERE sensor_id = ?`, [id], (err) => {
                const stmt = db.prepare('INSERT INTO sensor_categories (sensor_id, category_id) VALUES (?, ?)');
                category_ids.forEach(cid => stmt.run([id, cid]));
                stmt.finalize();
                res.json({ message: 'Ο αισθητήρας ενημερώθηκε' });
            });
        });
});

/**
 * DELETE /api/sensors/:id
 * Διαγραφή αισθητήρα. Λόγω ON DELETE CASCADE, διαγράφονται αυτόματα
 * οι σχέσεις στον sensor_categories και οι μετρήσεις στον measurements.
 */
app.delete('/api/sensors/:id', authenticateToken, requireAdmin, (req, res) => {
    const { id } = req.params;
    db.run(`DELETE FROM sensors WHERE id = ?`, [id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Ο αισθητήρας διαγράφηκε' });
    });
});


// =========================================================================
// MEASUREMENTS ROUTES - Ανάκτηση Μετρήσεων
// =========================================================================

/**
 * GET /api/measurements/:sensorId
 * Ανάκτηση μετρήσεων ενός συγκεκριμένου αισθητήρα.
 * 
 * Query params:
 *   - limit: μέγιστος αριθμός μετρήσεων (default: 200)
 *   - startDate, endDate: φίλτρο ημερομηνιών (ISO format)
 * 
 * Τα αποτελέσματα επιστρέφονται σε χρονολογική σειρά (αρχαιότερο → νεότερο)
 * ώστε να εμφανίζονται σωστά στο γράφημα χρονοσειράς.
 */
app.get('/api/measurements/:sensorId', authenticateToken, (req, res) => {
    const { sensorId } = req.params;
    const { limit = 200, startDate, endDate } = req.query;

    // Βασικό query: φέρνει μετρήσεις μαζί με το όνομα κατηγορίας
    let query = `
        SELECT m.id, m.value, m.timestamp, c.name as category_name
        FROM measurements m
        JOIN categories c ON m.category_id = c.id
        WHERE m.sensor_id = ?
    `;
    let params = [sensorId];

    if (startDate && endDate) {
        // Αν δόθηκαν ημερομηνίες, φιλτράρισμα χρονικού εύρους
        query += ` AND m.timestamp >= ? AND m.timestamp <= ? ORDER BY m.timestamp DESC`;
        params.push(startDate, endDate);
        query += ` LIMIT 1000`;
    } else {
        // Αλλιώς, φέρνουμε τις πιο πρόσφατες με limit
        query += ` ORDER BY m.timestamp DESC LIMIT ?`;
        params.push(limit);
    }

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        // Αντιστροφή σειράς: το frontend χρειάζεται χρονολογική σειρά
        res.json(rows.reverse());
    });
});


// =========================================================================
// STATS ROUTE - Στατιστικά για το Dashboard
// =========================================================================

/**
 * GET /api/stats
 * Επιστρέφει συγκεντρωτικά στατιστικά για τον κεντρικό πίνακα ελέγχου:
 *   - sensors_count: Πλήθος αισθητήρων
 *   - users_count: Πλήθος χρηστών
 *   - category_dist: Κατανομή αισθητήρων ανά κατηγορία (για PieChart)
 *   - measurements_count: Πλήθος μετρήσεων ανά κατηγορία
 *   - latest_temperature: Τελευταία μέτρηση θερμοκρασίας
 *   - latest_humidity: Τελευταία μέτρηση υγρασίας
 *   - temp_trend / hum_trend: Τάση (διαφορά τελευταίων 2 μετρήσεων)
 *   - recent_temperatures: 15 πρόσφατες μετρήσεις για μίνι γράφημα
 * 
 * Χρησιμοποιεί nested callbacks λόγω ασύγχρονης φύσης του sqlite3.
 */
app.get('/api/stats', authenticateToken, (req, res) => {
    // Αρχικοποίηση αντικειμένου στατιστικών
    let stats = {
        sensors_count: 0,
        users_count: 0,
        category_dist: [],
        measurements_count: [],
        latest_temperature: '--',
        latest_humidity: '--',
        temp_trend: 0,
        hum_trend: 0,
        recent_temperatures: []
    };

    // 1. Πλήθος αισθητήρων
    db.get('SELECT COUNT(*) as count FROM sensors', [], (err, row) => {
        stats.sensors_count = row ? row.count : 0;

        // 2. Πλήθος χρηστών
        db.get('SELECT COUNT(*) as count FROM users', [], (err, urow) => {
            stats.users_count = urow ? urow.count : 0;

            // 3. Κατανομή αισθητήρων ανά κατηγορία (για PieChart)
            const distQuery = `
                SELECT c.name, COUNT(sc.sensor_id) as count 
                FROM categories c 
                LEFT JOIN sensor_categories sc ON c.id = sc.category_id 
                GROUP BY c.id
            `;
            db.all(distQuery, [], (err, crows) => {
                stats.category_dist = crows || [];

                // 4. Πλήθος μετρήσεων ανά κατηγορία (για BarChart)
                const measQuery = `
                    SELECT c.name, COUNT(m.id) as total_measurements
                    FROM categories c
                    LEFT JOIN measurements m ON c.id = m.category_id
                    GROUP BY c.id
                `;
                db.all(measQuery, [], (err, mrows) => {
                    stats.measurements_count = mrows || [];

                    // 5. Τελευταία θερμοκρασία και τάση (σύγκριση 2 τελευταίων)
                    db.all(`SELECT value FROM measurements WHERE category_id = 1 ORDER BY timestamp DESC LIMIT 2`, [], (err, tempRows) => {
                        if (tempRows && tempRows.length > 0) {
                            stats.latest_temperature = tempRows[0].value;
                            if (tempRows.length > 1) {
                                stats.temp_trend = parseFloat((tempRows[0].value - tempRows[1].value).toFixed(1));
                            }
                        }

                        // 6. Πρόσφατες μετρήσεις θερμοκρασίας & υγρασίας (για LineChart)
                        db.all(`SELECT m1.timestamp, m1.value as temp, m2.value as hum 
                                FROM measurements m1
                                LEFT JOIN measurements m2 ON m1.timestamp = m2.timestamp AND m2.category_id = 2
                                WHERE m1.category_id = 1 
                                ORDER BY m1.timestamp DESC LIMIT 15`, [], (err, recentRows) => {
                            if (recentRows) {
                                // Μετατροπή σε μορφή κατάλληλη για γράφημα
                                stats.recent_temperatures = recentRows.reverse().map(r => ({
                                    timeLabel: new Date(r.timestamp).toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit' }),
                                    temp: r.temp,
                                    hum: r.hum
                                }));
                            }

                            // 7. Τελευταία υγρασία και τάση
                            db.all(`SELECT value FROM measurements WHERE category_id = 2 ORDER BY timestamp DESC LIMIT 2`, [], (err, humRows) => {
                                if (humRows && humRows.length > 0) {
                                    stats.latest_humidity = humRows[0].value;
                                    if (humRows.length > 1) {
                                        stats.hum_trend = parseFloat((humRows[0].value - humRows[1].value).toFixed(1));
                                    }
                                }

                                // Αποστολή τελικού αποτελέσματος
                                res.json(stats);
                            });
                        });
                    });
                });
            });
        });
    });
});


// =========================================================================
// BONUS: WEBHOOK ENDPOINT - Αυτοματοποιημένη Εισαγωγή Μετρήσεων
// =========================================================================

/**
 * POST /api/measurements/webhook
 * 
 * Δέχεται POST requests από εξωτερικές πηγές (π.χ. ESP32 αισθητήρες)
 * και αποθηκεύει τις μετρήσεις στη βάση αυτόματα.
 * 
 * Body: {
 *   device_id: "ESP32_C6_NODE",
 *   api_key: "iot_secret_key_2026",
 *   temperature: 25.5,  (προαιρετικό)
 *   humidity: 45.2       (προαιρετικό)
 * }
 * 
 * Δεν απαιτεί JWT - χρησιμοποιεί API key για ασφάλεια.
 * Αυτό είναι το bonus endpoint.
 */
app.post('/api/measurements/webhook', (req, res) => {
    const { device_id, temperature, humidity, api_key } = req.body;

    // Έλεγχος API key
    if (api_key !== 'iot_secret_key_2026') {
        return res.status(401).json({ error: 'Μη έγκυρο API KEY' });
    }

    // Αναζήτηση αισθητήρα με βάση το device_id
    db.get(`SELECT id FROM sensors WHERE device_id = ?`, [device_id], (err, sensor) => {
        if (err || !sensor) return res.status(404).json({ error: 'Άγνωστος αισθητήρας' });

        const sensorId = sensor.id;
        const now = new Date().toISOString();

        // Εισαγωγή θερμοκρασίας (category_id = 1)
        if (temperature !== undefined) {
            db.run(`INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (?, 1, ?, ?)`, [sensorId, temperature, now]);
        }
        // Εισαγωγή υγρασίας (category_id = 2)
        if (humidity !== undefined) {
            db.run(`INSERT INTO measurements (sensor_id, category_id, value, timestamp) VALUES (?, 2, ?, ?)`, [sensorId, humidity, now]);
        }

        res.json({ message: 'Οι μετρήσεις καταγράφηκαν επιτυχώς' });
    });
});


// =========================================================================
// ΕΚΚΙΝΗΣΗ SERVER
// =========================================================================

app.listen(PORT, () => {
    console.log(`Το Backend του IoT Dashboard τρέχει στο http://localhost:${PORT}`);
});
