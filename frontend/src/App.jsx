/**
 * App.jsx
 * 
 * Κεντρικό component της εφαρμογής.
 * Ορίζει τα routes (σελίδες) και το layout (sidebar + header + content).
 * 
 * Routes:
 *   /login    → Σελίδα σύνδεσης (μόνο για μη συνδεδεμένους)
 *   /         → Dashboard (απαιτεί σύνδεση)
 *   /history  → Ιστορικό αισθητήρα (απαιτεί σύνδεση)
 *   /admin    → Σελίδα διαχείρισης (μόνο admin)
 * 
 * Χρησιμοποιεί ProtectedRoute component για έλεγχο πρόσβασης.
 */

import React, { useContext } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthContext } from './contexts/AuthContext';

// Σελίδες της εφαρμογής
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import Admin from './pages/Admin';

// Components layout
import Sidebar from './components/Sidebar';
import Header from './components/Header';

/**
 * ProtectedRoute - Component προστασίας routes
 * 
 * Ελέγχει αν ο χρήστης είναι συνδεδεμένος (και αν απαιτείται, αν είναι admin).
 * Αν δεν πληρούνται οι προϋποθέσεις, ανακατευθύνει στο login ή στο dashboard.
 * 
 * Props:
 *   - children: τα παιδιά components που θα εμφανιστούν
 *   - requireAdmin: αν true, απαιτείται role='admin'
 */
const ProtectedRoute = ({ children, requireAdmin }) => {
    const { user } = useContext(AuthContext);
    
    // Αν δεν υπάρχει χρήστης → login
    if (!user) return <Navigate to="/login" replace />;
    
    // Αν απαιτείται admin και ο χρήστης δεν είναι → dashboard
    if (requireAdmin && user.role !== 'admin') return <Navigate to="/" replace />;
    
    return children;
};

/**
 * App - Κύριο component
 * 
 * Layout:
 *   - Αν ο χρήστης είναι συνδεδεμένος: Sidebar (αριστερά) + Main Content (δεξιά)
 *   - Αν δεν είναι: μόνο Login σε πλήρες πλάτος
 */
function App() {
    const { user } = useContext(AuthContext);
    const location = useLocation();
    // Ελέγχουμε αν είμαστε στη σελίδα login
    const isLoginRoute = location.pathname === '/login';

    return (
        <>
            {/* Sidebar: εμφανίζεται μόνο αν ο χρήστης είναι συνδεδεμένος */}
            {user && !isLoginRoute && <Sidebar />}

            {/* Main content area */}
            <main className={user && !isLoginRoute ? 'main-content' : 'login-container'}>
                {/* Header: εμφανίζεται μόνο αν ο χρήστης είναι συνδεδεμένος */}
                {user && !isLoginRoute && <Header />}
                
                {/* Ορισμός Routes */}
                <Routes>
                    {/* Login: αν είναι ήδη συνδεδεμένος, πήγαινε στο dashboard */}
                    <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
                    
                    {/* Dashboard: η κεντρική σελίδα */}
                    <Route path="/" element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    } />
                    
                    {/* History: σελίδα λεπτομερειών/ιστορικού αισθητήρα */}
                    {/* Το :sensorId είναι προαιρετικό (αν δεν δοθεί, δείχνει dropdown) */}
                    <Route path="/history/:sensorId?" element={
                        <ProtectedRoute>
                            <History />
                        </ProtectedRoute>
                    } />
                    
                    {/* Admin: σελίδα διαχείρισης (μόνο admin) */}
                    <Route path="/admin" element={
                        <ProtectedRoute requireAdmin={true}>
                            <Admin />
                        </ProtectedRoute>
                    } />

                    {/* Catch-all: οποιοδήποτε άλλο path → dashboard */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </main>
        </>
    );
}

export default App;
