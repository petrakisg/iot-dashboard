/**
 * sensor_simulator.js
 * 
 * Προσομοιωτής αισθητήρα IoT.
 * Στέλνει περιοδικά POST requests στο webhook endpoint του backend
 * με τυχαίες τιμές θερμοκρασίας και υγρασίας.
 * 
 * Αυτό αντικαθιστά ένα πραγματικό ESP32/IoT device για σκοπούς δοκιμής.
 * 
 * Εκτέλεση: node sensor_simulator.js
 * (Απαιτείται ο backend server να τρέχει στο port 5000)
 */

// Ρυθμίσεις σύνδεσης
const API_URL = 'http://localhost:5000/api/measurements/webhook';
const DEVICE_ID = 'ESP32_C6_NODE';       // Πρέπει να υπάρχει στη ΒΔ
const API_KEY = 'iot_secret_key_2026';   // Πρέπει να ταιριάζει με το server.js
const INTERVAL_MS = 5000;               // Αποστολή κάθε 5 δευτερόλεπτα

// Αρχικές τιμές αισθητήρα
let currentTemp = 24.0;
let currentHum = 45.0;

console.log('Εκκίνηση Προσομοιωτή Αισθητήρα');
console.log(`Αποστολή δεδομένων κάθε ${INTERVAL_MS / 1000} δευτερόλεπτα...`);
console.log('----------------------------------------------------');

// Περιοδική αποστολή μετρήσεων
setInterval(async () => {
    // Μικρές τυχαίες μεταβολές για ρεαλισμό
    // Θερμοκρασία: +/- 0.5 βαθμοί
    currentTemp += (Math.random() - 0.5);
    // Υγρασία: +/- 2%
    currentHum += (Math.random() - 0.5) * 4;

    // Περιορισμός τιμών σε λογικά πλαίσια
    currentTemp = Math.max(15, Math.min(35, currentTemp));  // 15°C - 35°C
    currentHum = Math.max(30, Math.min(70, currentHum));    // 30% - 70%

    // Στρογγυλοποίηση σε 1 δεκαδικό ψηφίο
    const tempToSend = parseFloat(currentTemp.toFixed(1));
    const humToSend = parseFloat(currentHum.toFixed(1));

    // Δημιουργία payload (σώμα αιτήματος)
    const payload = {
        device_id: DEVICE_ID,
        api_key: API_KEY,
        temperature: tempToSend,
        humidity: humToSend
    };

    try {
        // Αποστολή POST request στο webhook endpoint
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        if (response.ok) {
            console.log(`[OK] Θερμοκρασία: ${tempToSend}C | Υγρασία: ${humToSend}%`);
        } else {
            console.error(`[ΣΦΑΛΜΑ] Αποτυχία (Status: ${response.status})`);
        }
    } catch (error) {
        console.error(`[ΣΦΑΛΜΑ] Αποτυχία αποστολής: ${error.message}`);
    }
}, INTERVAL_MS);
