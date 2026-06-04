/**
 * Header.jsx
 * 
 * Component πάνω μπάρας (header) της εφαρμογής.
 * Εμφανίζει:
 *   - Τίτλο τρέχουσας σελίδας (αλλάζει δυναμικά βάσει route)
 *   - Ημερομηνία και ώρα τελευταίας ενημέρωσης (real-time)
 * 
 * Χρησιμοποιεί useLocation (React Router) για να γνωρίζει σε ποια σελίδα βρισκόμαστε.
 */

import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const Header = () => {
    // State για το ρολόι (ενημερώνεται κάθε δευτερόλεπτο)
    const [time, setTime] = useState(new Date());
    const location = useLocation();

    // useEffect: Ρολόι - ενημέρωση κάθε 1 δευτερόλεπτο
    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        // Cleanup: καθαρισμός interval κατά το unmount
        return () => clearInterval(timer);
    }, []);

    /**
     * getPageTitle - Επιστρέφει τον τίτλο ανάλογα με το τρέχον route
     */
    const getPageTitle = () => {
        if (location.pathname === '/') return 'Επισκόπηση Κεντρικού Πίνακα';
        if (location.pathname.startsWith('/history')) return 'Ιστορικό & Λεπτομέρειες Αισθητήρα';
        if (location.pathname === '/admin') return 'Διαχείριση Συστήματος';
        return 'IoT Dashboard';
    };

    return (
        <header className="header-bar">
            {/* Αριστερό μέρος: Τίτλος σελίδας + ώρα ενημέρωσης */}
            <div className="header-left">
                <h1 id="pageTitle">{getPageTitle()}</h1>
                <p className="subtitle">
                    Ενημέρωση: {time.toLocaleTimeString('el-GR')}
                </p>
            </div>
            
            {/* Δεξί μέρος: Ημερομηνία & Ώρα */}
            <div className="header-right">
                <div className="system-info">
                    <span>{time.toLocaleDateString('el-GR')}</span>
                    <span>{time.toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
            </div>
        </header>
    );
};

export default Header;
