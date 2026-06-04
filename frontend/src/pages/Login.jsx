/**
 * Login.jsx
 * 
 * Σελίδα ταυτοποίησης (Login).
 * Εμφανίζεται σε μη συνδεδεμένους χρήστες.
 * 
 * Λειτουργία:
 *   - Φόρμα με username & password
 *   - Toggle εμφάνισης/απόκρυψης κωδικού (eye icon)
 *   - Κλήση API login μέσω AuthContext
 *   - Εμφάνιση σφάλματος αν αποτύχει
 *   - Demo credentials στο κάτω μέρος (για ευκολία δοκιμής)
 */

import React, { useState, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { LogIn, Eye, EyeOff, User, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    // State για τα πεδία φόρμας
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');

    // Context: συνάρτηση login
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    /**
     * handleSubmit - Χειρισμός υποβολής φόρμας
     * Καλεί τη συνάρτηση login του AuthContext
     * Αν πετύχει → ανακατεύθυνση στο Dashboard
     * Αν αποτύχει → εμφάνιση σφάλματος
     */
    const handleSubmit = async (e) => {
        e.preventDefault(); // Αποτροπή reload σελίδας
        try {
            await login(username, password);
            navigate('/');
        } catch (err) {
            setError('Λάθος όνομα χρήστη ή κωδικός πρόσβασης');
        }
    };

    return (
        <div className="login-container">
            <div className="login-card glass-panel">
                {/* Τίτλος */}
                <h2 style={{ marginBottom: '4px', fontSize: '1.5rem', fontWeight: '700' }}>
                    IoT Dashboard
                </h2>
                <p className="subtitle" style={{ marginBottom: '30px', fontSize: '0.9rem' }}>
                    Είσοδος στο Σύστημα
                </p>
                
                {/* Μήνυμα σφάλματος */}
                {error && (
                    <div style={{ 
                        color: 'var(--danger)', marginBottom: '15px', fontWeight: '600',
                        fontSize: '0.85rem', padding: '10px 14px', borderRadius: '8px',
                        background: 'var(--danger-light)', border: '1px solid rgba(220, 38, 38, 0.2)'
                    }}>
                        {error}
                    </div>
                )}

                {/* Φόρμα σύνδεσης */}
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                    
                    {/* Πεδίο: Όνομα Χρήστη */}
                    <div className="form-group">
                        <label style={{ fontSize: '0.85rem', fontWeight: '600', marginBottom: '6px', display: 'block', textAlign: 'left' }}>
                            Όνομα Χρήστη
                        </label>
                        <div style={{ position: 'relative' }}>
                            {/* Εικονίδιο χρήστη μέσα στο input */}
                            <User size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                            <input 
                                type="text" 
                                className="glass-input" 
                                value={username} 
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                style={{ paddingLeft: '40px', width: '100%', boxSizing: 'border-box', marginBottom: 0 }}
                                placeholder="Όνομα Χρήστη"
                            />
                        </div>
                    </div>
                    
                    {/* Πεδίο: Κωδικός Πρόσβασης */}
                    <div className="form-group">
                        <label style={{ fontSize: '0.85rem', fontWeight: '600', marginBottom: '6px', display: 'block', textAlign: 'left' }}>
                            Κωδικός Πρόσβασης
                        </label>
                        <div style={{ position: 'relative' }}>
                            {/* Εικονίδιο κλειδαριάς */}
                            <Lock size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                            <input 
                                type={showPassword ? 'text' : 'password'}
                                className="glass-input" 
                                value={password} 
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                style={{ paddingLeft: '40px', paddingRight: '44px', width: '100%', boxSizing: 'border-box', marginBottom: 0 }}
                                placeholder="Κωδικός Πρόσβασης"
                            />
                            {/* Κουμπί toggle εμφάνισης κωδικού */}
                            <button 
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{ 
                                    position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
                                    background: 'none', border: 'none', cursor: 'pointer', 
                                    color: 'var(--text-muted)', padding: '4px', display: 'flex',
                                    alignItems: 'center', justifyContent: 'center'
                                }}
                                tabIndex={-1}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>
                    
                    {/* Κουμπί Σύνδεσης */}
                    <button type="submit" className="glass-btn btn-primary" style={{ 
                        marginTop: '6px', padding: '12px', fontSize: '1rem', fontWeight: '600',
                        borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                    }}>
                        <LogIn size={18} /> Είσοδος
                    </button>
                </form>

                {/* Demo credentials (για εύκολη δοκιμή) */}
                <div style={{ 
                    marginTop: '24px', fontSize: '0.78rem', color: 'var(--text-muted)',
                    padding: '12px', borderRadius: '8px', background: 'var(--bg-color)',
                    border: '1px solid var(--border-color)', lineHeight: '1.6'
                }}>
                    <span style={{ fontWeight: '600' }}>Demo Admin:</span> admin / admin123 <br/>
                    <span style={{ fontWeight: '600' }}>Demo User:</span> user1 / user123
                </div>
            </div>
        </div>
    );
};

export default Login;
