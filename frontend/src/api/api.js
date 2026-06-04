/**
 * api.js
 * 
 * Ρύθμιση του Axios HTTP client για επικοινωνία με το backend API.
 * 
 * Λειτουργίες:
 *   1. Ορισμός βασικού URL (http://localhost:5000/api)
 *   2. Request Interceptor: Προσθέτει αυτόματα το JWT token σε κάθε request
 *   3. Response Interceptor: Αν λάβουμε 401/403, αφαιρούμε το token και 
 *      ανακατευθύνουμε στο login (αυτόματο logout σε expired tokens)
 * 
 * Χρήση: import api from './api/api'; api.get('/sensors');
 */

import axios from 'axios';

// Δημιουργία Axios instance με βασικό URL
const api = axios.create({
    baseURL: 'http://localhost:5000/api',
});

/**
 * Request Interceptor
 * 
 * Εκτελείται ΠΡΙΝ από κάθε HTTP request.
 * Αν υπάρχει αποθηκευμένο JWT token στο localStorage,
 * το προσθέτει στο Authorization header ως "Bearer <token>".
 * Αυτό σημαίνει ότι δεν χρειάζεται να στέλνουμε χειροκίνητα
 * το token σε κάθε κλήση API.
 */
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('iot_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

/**
 * Response Interceptor
 * 
 * Εκτελείται ΜΕΤΑ από κάθε HTTP response.
 * Αν η απάντηση είναι 401 (Unauthorized) ή 403 (Forbidden),
 * σημαίνει ότι το token έχει λήξει ή δεν είναι έγκυρο.
 * Σε αυτή την περίπτωση:
 *   1. Αφαιρούμε το token από localStorage
 *   2. Ανακατευθύνουμε τον χρήστη στη σελίδα login
 * 
 * Εξαίρεση: Αν ήδη βρισκόμαστε στο /login, δεν κάνουμε redirect
 * (αποφυγή ατέρμονου loop).
 */
api.interceptors.response.use(
    (response) => response, // Επιτυχής απάντηση → προώθηση
    (error) => {
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
            // Αν δεν είμαστε ήδη στο login, κάνουμε logout και redirect
            if (window.location.pathname !== '/login') {
                localStorage.removeItem('iot_token');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error); // Προώθηση σφάλματος στο catch block
    }
);

export default api;
