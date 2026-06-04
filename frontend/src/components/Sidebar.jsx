/**
 * Sidebar.jsx
 * 
 * Πλευρική μπάρα πλοήγησης (sidebar).
 * Εμφανίζει:
 *   - Τίτλο εφαρμογής ("IoT Dashboard")
 *   - Links πλοήγησης: Επισκόπηση, Ιστορικό, Διαχείριση (μόνο admin)
 *   - Ενεργούς χρήστες (μόνο admin)
 *   - Στοιχεία χρήστη και κουμπί αποσύνδεσης
 * 
 * Χρησιμοποιεί NavLink (React Router) για active state στα links.
 * Χρησιμοποιεί Lucide icons για τα εικονίδια.
 */

import React, { useContext, useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Activity, History, Settings, Power, Users } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import api from '../api/api';

const Sidebar = () => {
    // Ανάκτηση στοιχείων χρήστη και συνάρτησης αποσύνδεσης
    const { user, logout } = useContext(AuthContext);
    const [usersList, setUsersList] = useState([]);
    const navigate = useNavigate();

    // Φόρτωση λίστας ενεργών χρηστών (μόνο αν ο χρήστης είναι admin)
    useEffect(() => {
        if (user?.role === 'admin') {
            const fetchUsers = async () => {
                try {
                    const res = await api.get('/users');
                    setUsersList(res.data);
                } catch (error) {
                    console.error('Σφάλμα φόρτωσης χρηστών:', error);
                }
            };
            fetchUsers();
            // Ανανέωση λίστας κάθε 5 δευτερόλεπτα (συγχρονισμός με Dashboard)
            const interval = setInterval(fetchUsers, 5000);
            return () => clearInterval(interval);
        }
    }, [user]);

    return (
        <nav className="sidebar">
            {/* Τίτλος εφαρμογής */}
            <div className="brand" style={{ fontSize: '1.2rem', paddingLeft: '5px' }}>
                IoT Dashboard
            </div>
            
            {/* Links πλοήγησης */}
            <ul className="nav-links" style={{ marginBottom: '20px' }}>
                {/* Επισκόπηση (Dashboard) - ορατό σε όλους */}
                <li>
                    <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                        <Activity size={20} /> Επισκόπηση
                    </NavLink>
                </li>

                {/* Ιστορικό αισθητήρων - ορατό σε όλους */}
                <li>
                    <NavLink to="/history" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                        <History size={20} /> Ιστορικό
                    </NavLink>
                </li>

                {/* Διαχείριση - μόνο για admin χρήστες */}
                {user?.role === 'admin' && (
                    <li>
                        <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                            <Settings size={20} /> Διαχείριση
                        </NavLink>
                    </li>
                )}
            </ul>

            {/* Ενεργοί Χρήστες (μόνο για Admin) */}
            {user?.role === 'admin' && (
                <div style={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', paddingRight: '5px' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-muted)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Users size={16} /> Ενεργοί Χρήστες
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {usersList.map(u => (
                            <div 
                                key={u.id} 
                                className="hover-card"
                                onClick={() => navigate('/admin', { state: { editUser: u } })}
                                title={`Επεξεργασία ${u.username}`}
                                style={{ background: 'var(--bg-color)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', cursor: 'pointer' }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                    <strong style={{ color: 'var(--primary)', fontSize: '0.9rem' }}>{u.username}</strong>
                                    <span className={u.role === 'admin' ? 'badge badge-danger' : 'badge badge-safe'} style={{ fontSize: '0.65rem', padding: '2px 6px' }}>
                                        {u.role === 'admin' ? 'ADMIN' : 'USER'}
                                    </span>
                                </div>
                                <div style={{ color: 'var(--text-main)', fontSize: '0.85rem', fontWeight: '500', marginBottom: '2px' }}>{u.full_name}</div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{u.email}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            
            {/* Κάτω μέρος: Στοιχεία χρήστη & Αποσύνδεση */}
            <div className="sidebar-footer" style={{ marginTop: user?.role === 'admin' ? '20px' : 'auto' }}>
                {/* Ετικέτα "ΧΡΗΣΤΗΣ" */}
                <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-muted)', marginBottom: '5px' }}>
                    Χρήστης
                </div>
                {/* Πλήρες όνομα χρήστη */}
                <div style={{ fontSize: '0.95rem', color: 'var(--text-main)', marginBottom: '15px' }}>
                    {user?.full_name || 'Χρήστης'}
                </div>
                {/* Κουμπί αποσύνδεσης */}
                <div 
                    onClick={logout} 
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: 'var(--danger)', fontSize: '0.9rem', fontWeight: '600' }}
                >
                    <Power size={18} /> Αποσύνδεση
                </div>
            </div>
        </nav>
    );
};

export default Sidebar;
