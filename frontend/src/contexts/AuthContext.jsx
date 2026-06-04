/**
 * AuthContext.jsx
 * 
 * React Context για τη διαχείριση αυθεντικοποίησης (authentication).
 * Παρέχει σε ΟΛΑ τα components πρόσβαση στα εξής:
 *   - user: Τα στοιχεία του συνδεδεμένου χρήστη (ή null αν δεν είναι συνδεδεμένος)
 *   - login(username, password): Συνάρτηση σύνδεσης
 *   - logout(): Συνάρτηση αποσύνδεσης
 *   - loading: Boolean που δηλώνει αν γίνεται ακόμα έλεγχος session
 * 
 * Το token αποθηκεύεται στο localStorage ώστε ο χρήστης να παραμένει
 * συνδεδεμένος ακόμα και μετά από refresh (μέχρι να λήξει ή κάνει logout).
 */

import React, { createContext, useState, useEffect } from 'react';
import api from '../api/api';

// Δημιουργία Context - χρησιμοποιείται με useContext(AuthContext)
export const AuthContext = createContext();

/**
 * AuthProvider - Wrapper component
 * 
 * Τυλίγει ολόκληρη την εφαρμογή (στο main.jsx) και παρέχει
 * τα authentication δεδομένα μέσω Context API.
 */
export const AuthProvider = ({ children }) => {
    // State: Στοιχεία χρήστη (null = μη συνδεδεμένος)
    const [user, setUser] = useState(null);
    // State: Φόρτωση (true ενώ ελέγχεται αν υπάρχει αποθηκευμένο session)
    const [loading, setLoading] = useState(true);

    /**
     * useEffect: Έλεγχος αποθηκευμένου session κατά το mount
     * 
     * Κατά την πρώτη φόρτωση, ελέγχει αν υπάρχει αποθηκευμένο JWT token
     * στο localStorage. Αν ναι, κάνει GET /api/auth/me για να πάρει
     * τα στοιχεία χρήστη. Αν το token έχει λήξει, το διαγράφει.
     */
    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('iot_token');
            if (token) {
                try {
                    // Κλήση API: επαλήθευση token και ανάκτηση στοιχείων χρήστη
                    const res = await api.get('/auth/me');
                    setUser(res.data.user);
                } catch (error) {
                    // Αν το token δεν είναι έγκυρο, αφαιρούμε το
                    console.error('Μη έγκυρο token, αποσύνδεση');
                    localStorage.removeItem('iot_token');
                }
            }
            // Ο έλεγχος ολοκληρώθηκε (ανεξαρτήτως αποτελέσματος)
            setLoading(false);
        };
        checkAuth();
    }, []);

    /**
     * login - Σύνδεση χρήστη
     * 
     * Στέλνει POST /api/auth/login με username/password.
     * Αν πετύχει, αποθηκεύει το token και ενημερώνει το state.
     * Αν αποτύχει, πετάει error (χειρίζεται στο Login.jsx).
     */
    const login = async (username, password) => {
        const res = await api.post('/auth/login', { username, password });
        localStorage.setItem('iot_token', res.data.token);
        setUser(res.data.user);
    };

    /**
     * logout - Αποσύνδεση χρήστη
     * 
     * Αφαιρεί το token από localStorage και μηδενίζει τα στοιχεία χρήστη.
     * Αυτό προκαλεί re-render σε όλα τα components που χρησιμοποιούν AuthContext
     * και ο χρήστης ανακατευθύνεται στο login.
     */
    const logout = () => {
        localStorage.removeItem('iot_token');
        setUser(null);
    };

    return (
        // Παροχή auth δεδομένων σε όλα τα children components
        // {!loading && children}: εμφανίζει τα children ΜΟΝΟ αφού ολοκληρωθεί ο έλεγχος session
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
