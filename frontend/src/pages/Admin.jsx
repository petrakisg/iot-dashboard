/**
 * Admin.jsx
 * 
 * Σελίδα Διαχείρισης (μόνο για Admin χρήστες).
 * Περιέχει δύο tabs:
 *   1. Διαχείριση Αισθητήρων: Φόρμα CRUD + λίστα αισθητήρων
 *   2. Διαχείριση Χρηστών: Φόρμα CRUD + λίστα χρηστών
 * 
 * Κάθε tab περιέχει:
 *   - Φόρμα (εισαγωγή/επεξεργασία): Εναλλάσσεται μεταξύ "Προσθήκη" και "Επεξεργασία"
 *   - Πίνακας υπαρχόντων: Με κουμπιά Επεξεργασίας & Διαγραφής
 * 
 * Η πρόσβαση ελέγχεται στο route level (ProtectedRoute requireAdmin)
 * ΚΑΙ στο component level (εμφάνιση μηνύματος αν δεν είναι admin).
 */

import React, { useState, useEffect, useContext } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/api';
import { AuthContext } from '../contexts/AuthContext';

const Admin = () => {
    const { user } = useContext(AuthContext);
    const location = useLocation();

    // State: Δεδομένα
    const [sensors, setSensors] = useState([]);       // Λίστα αισθητήρων
    const [users, setUsers] = useState([]);           // Λίστα χρηστών
    const [categories, setCategories] = useState([]); // Κατηγορίες μετρήσεων (δυναμικά από DB)

    // State: Φόρμες
    const [sensorForm, setSensorForm] = useState({ id: null, device_id: '', name: '', description: '', category_ids: [] });
    const [userForm, setUserForm] = useState({ id: null, username: '', password: '', full_name: '', email: '', role: 'user' });

    // State: Ενεργό tab (null = κανένα, 'sensors', 'users')
    const [activeTab, setActiveTab] = useState(null);

    // Φόρτωση δεδομένων κατά το mount
    useEffect(() => {
        loadData();
    }, []);

    // Έλεγχος αν ήρθαμε από το Sidebar με σκοπό επεξεργασία χρήστη
    useEffect(() => {
        if (location.state?.editUser && users.length > 0) {
            const u = location.state.editUser;
            setActiveTab('users');
            setUserForm({
                id: u.id,
                username: u.username,
                password: '',
                full_name: u.full_name,
                email: u.email,
                role: u.role
            });
            // Καθαρίζουμε το state του router (window history replace) ώστε να μην ανοίγει πάντα αυτόν αν κάνουμε refresh
            window.history.replaceState({}, document.title)
        }
    }, [location.state, users]);

    /**
     * loadData - Φόρτωση αισθητήρων, χρηστών και κατηγοριών
     * Χρησιμοποιεί Promise.all για παράλληλα requests
     */
    const loadData = async () => {
        const [sensRes, usersRes, catRes] = await Promise.all([
            api.get('/sensors'),
            api.get('/users'),
            api.get('/categories')
        ]);
        setSensors(sensRes.data);
        setUsers(usersRes.data);
        setCategories(catRes.data);
    };


    // =========================================================================
    // ΔΙΑΧΕΙΡΙΣΗ ΑΙΣΘΗΤΗΡΩΝ - CRUD
    // =========================================================================

    /**
     * handleSensorSubmit - Υποβολή φόρμας αισθητήρα
     * Αν sensorForm.id υπάρχει → PUT (ενημέρωση)
     * Αν sensorForm.id = null → POST (δημιουργία)
     */
    const handleSensorSubmit = async (e) => {
        e.preventDefault();
        try {
            if (sensorForm.id) {
                await api.put(`/sensors/${sensorForm.id}`, sensorForm);
                alert('Ο Αισθητήρας ενημερώθηκε!');
            } else {
                await api.post('/sensors', sensorForm);
                alert('Ο Αισθητήρας προστέθηκε!');
            }
            // Reset φόρμας μετά την επιτυχία
            setSensorForm({ id: null, device_id: '', name: '', description: '', category_ids: [] });
            loadData(); // Ανανέωση λίστας
        } catch (err) {
            alert(err.response?.data?.error || 'Σφάλμα');
        }
    };

    /**
     * handleDeleteSensor - Διαγραφή αισθητήρα
     * Ζητάει επιβεβαίωση πριν τη διαγραφή
     */
    const handleDeleteSensor = async (id) => {
        if (window.confirm('Είστε σίγουροι για τη διαγραφή αυτού του αισθητήρα;')) {
            await api.delete(`/sensors/${id}`);
            loadData();
        }
    };


    // =========================================================================
    // ΔΙΑΧΕΙΡΙΣΗ ΧΡΗΣΤΩΝ - CRUD
    // =========================================================================

    /**
     * handleUserSubmit - Υποβολή φόρμας χρήστη
     * Αν userForm.id υπάρχει → PUT (ενημέρωση)
     * Αν userForm.id = null → POST (δημιουργία)
     */
    const handleUserSubmit = async (e) => {
        e.preventDefault();
        try {
            if (userForm.id) {
                await api.put(`/users/${userForm.id}`, userForm);
                alert('Ο Χρήστης ενημερώθηκε!');
            } else {
                await api.post('/users', userForm);
                alert('Ο Χρήστης προστέθηκε!');
            }
            setUserForm({ id: null, username: '', password: '', full_name: '', email: '', role: 'user' });
            loadData();
        } catch (err) {
            alert(err.response?.data?.error || 'Σφάλμα');
        }
    };

    /**
     * handleDeleteUser - Διαγραφή χρήστη
     */
    const handleDeleteUser = async (id) => {
        if (window.confirm('Είστε σίγουροι για τη διαγραφή αυτού του χρήστη;')) {
            await api.delete(`/users/${id}`);
            loadData();
        }
    };


    // =========================================================================
    // ΕΛΕΓΧΟΣ ΔΙΚΑΙΩΜΑΤΩΝ
    // =========================================================================

    // Αν ο χρήστης δεν είναι admin, εμφάνιση μηνύματος
    if (user?.role !== 'admin') {
        return (
            <div className="view-section" style={{ color: 'var(--danger)', textAlign: 'center', marginTop: '50px' }}>
                Δεν έχετε δικαιώματα διαχειριστή.
            </div>
        );
    }


    // =========================================================================
    // RENDER
    // =========================================================================

    return (
        <div className="view-section" style={{ height: '100%', overflow: 'auto', padding: '0' }}>
            
            {/* ===== TABS ΠΛΟΗΓΗΣΗΣ ===== */}
            <div style={{ display: 'flex', gap: '0', marginBottom: '20px', borderBottom: '2px solid var(--border-color)', flexShrink: 0 }}>
                {/* Tab: Αισθητήρες */}
                <button 
                    onClick={() => setActiveTab('sensors')}
                    style={{ 
                        padding: '12px 24px', background: 'none', border: 'none', cursor: 'pointer',
                        fontSize: '0.95rem', fontWeight: activeTab === 'sensors' ? '600' : '400',
                        color: activeTab === 'sensors' ? 'var(--primary)' : 'var(--text-muted)',
                        borderBottom: activeTab === 'sensors' ? '2px solid var(--primary)' : '2px solid transparent',
                        marginBottom: '-2px', transition: 'color 0.2s'
                    }}
                >
                    Διαχείριση Αισθητήρων
                </button>
                {/* Tab: Χρήστες */}
                <button 
                    onClick={() => setActiveTab('users')}
                    style={{ 
                        padding: '12px 24px', background: 'none', border: 'none', cursor: 'pointer',
                        fontSize: '0.95rem', fontWeight: activeTab === 'users' ? '600' : '400',
                        color: activeTab === 'users' ? 'var(--primary)' : 'var(--text-muted)',
                        borderBottom: activeTab === 'users' ? '2px solid var(--primary)' : '2px solid transparent',
                        marginBottom: '-2px', transition: 'color 0.2s'
                    }}
                >
                    Διαχείριση Χρηστών
                </button>
            </div>

            {/* Αρχική κατάσταση: μήνυμα επιλογής tab */}
            {!activeTab && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, color: 'var(--text-muted)', paddingTop: '80px' }}>
                    <h2 style={{ margin: '0 0 8px 0', fontWeight: 'normal', fontSize: '1.2rem' }}>Διαχείριση Συστήματος</h2>
                    <p style={{ margin: 0, opacity: 0.7, fontSize: '0.9rem' }}>Επιλέξτε μια κατηγορία από τα tabs.</p>
                </div>
            )}


            {/* ===== TAB: ΑΙΣΘΗΤΗΡΕΣ ===== */}
            {activeTab === 'sensors' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>

                {/* --- Φόρμα Αισθητήρα --- */}
                <div className="glass-panel" style={{ padding: '24px', borderRadius: '12px' }}>
                    <h2 style={{ margin: '0 0 20px 0', fontSize: '1.1rem', color: 'var(--text-main)', fontWeight: '600' }}>
                        {sensorForm.id ? 'Επεξεργασία Αισθητήρα' : 'Προσθήκη Νέου Αισθητήρα'}
                    </h2>
                    <form onSubmit={handleSensorSubmit}>
                        {/* Πεδία: Device ID, Όνομα, Περιγραφή */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '500' }}>ID Συσκευής</label>
                                <input type="text" className="glass-input" style={{ width: '100%', padding: '10px 14px', fontSize: '0.9rem', marginBottom: 0 }} value={sensorForm.device_id} onChange={e => setSensorForm({...sensorForm, device_id: e.target.value})} required />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '500' }}>Όνομα</label>
                                <input type="text" className="glass-input" style={{ width: '100%', padding: '10px 14px', fontSize: '0.9rem', marginBottom: 0 }} value={sensorForm.name} onChange={e => setSensorForm({...sensorForm, name: e.target.value})} required />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '500' }}>Περιγραφή</label>
                                <input type="text" className="glass-input" style={{ width: '100%', padding: '10px 14px', fontSize: '0.9rem', marginBottom: 0 }} value={sensorForm.description} onChange={e => setSensorForm({...sensorForm, description: e.target.value})} />
                            </div>
                        </div>

                        {/* Κατηγορίες (checkboxes - δυναμικά από DB) */}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '500' }}>Κατηγορίες Μετρήσεων (τουλάχιστον 1)</label>
                            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                                {categories.map(cat => (
                                    <label key={cat.id} style={{ 
                                        display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', 
                                        padding: '6px 14px', 
                                        background: sensorForm.category_ids.includes(cat.id) ? 'var(--primary-light)' : 'var(--bg-color)', 
                                        border: sensorForm.category_ids.includes(cat.id) ? '1px solid var(--primary)' : '1px solid var(--border-color)', 
                                        borderRadius: '8px', fontSize: '0.85rem', fontWeight: '500', 
                                        color: sensorForm.category_ids.includes(cat.id) ? 'var(--primary)' : 'var(--text-main)', 
                                        transition: 'all 0.2s' 
                                    }}>
                                        <input 
                                            type="checkbox" 
                                            style={{ width: '14px', height: '14px', accentColor: 'var(--primary)' }} 
                                            checked={sensorForm.category_ids.includes(cat.id)} 
                                            onChange={(e) => { 
                                                const checked = e.target.checked; 
                                                setSensorForm(prev => ({ 
                                                    ...prev, 
                                                    category_ids: checked 
                                                        ? [...prev.category_ids, cat.id] 
                                                        : prev.category_ids.filter(id => id !== cat.id) 
                                                })); 
                                            }} 
                                        />
                                        {cat.name}
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Κουμπιά */}
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                            {sensorForm.id && <button type="button" className="glass-btn" style={{ padding: '8px 20px', fontSize: '0.85rem' }} onClick={() => setSensorForm({ id: null, device_id: '', name: '', description: '', category_ids: [] })}>Ακύρωση</button>}
                            <button type="submit" className="glass-btn btn-primary" style={{ padding: '8px 24px', fontSize: '0.85rem' }}>Αποθήκευση</button>
                        </div>
                    </form>
                </div>

                {/* --- Λίστα Αισθητήρων --- */}
                <div className="glass-panel" style={{ padding: '24px', borderRadius: '12px', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexShrink: 0 }}>
                        <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-main)', fontWeight: '600' }}>Λίστα Υπαρχόντων Αισθητήρων</h3>
                        {sensorForm.id && <button type="button" className="glass-btn btn-primary" style={{ padding: '6px 14px', fontSize: '0.8rem' }} onClick={() => setSensorForm({ id: null, device_id: '', name: '', description: '', category_ids: [] })}>+ Νέος Αισθητήρας</button>}
                    </div>
                    <div style={{ overflowY: 'auto', flex: 1 }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr>
                                    <th style={{ textAlign: 'left', padding: '10px 14px', fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600', borderBottom: '1px solid var(--border-color)' }}>ID Συσκευής</th>
                                    <th style={{ textAlign: 'left', padding: '10px 14px', fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600', borderBottom: '1px solid var(--border-color)' }}>Όνομα</th>
                                    <th style={{ textAlign: 'left', padding: '10px 14px', fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600', borderBottom: '1px solid var(--border-color)' }}>Περιγραφή</th>
                                    <th style={{ textAlign: 'right', padding: '10px 14px', fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600', borderBottom: '1px solid var(--border-color)' }}>Ενέργειες</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sensors.map(s => (
                                    <tr key={s.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '12px 14px', fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-main)' }}>{s.device_id}</td>
                                        <td style={{ padding: '12px 14px', fontSize: '0.9rem', color: 'var(--text-main)' }}>{s.name}</td>
                                        <td style={{ padding: '12px 14px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{s.description || '—'}</td>
                                        <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                                            {/* Κουμπί Επεξεργασίας: γεμίζει τη φόρμα με τα στοιχεία */}
                                            <button style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '500', padding: '4px 8px' }} onClick={() => setSensorForm({id: s.id, device_id: s.device_id, name: s.name, description: s.description, category_ids: s.category_ids})}>Επεξεργασία</button>
                                            {/* Κουμπί Διαγραφής */}
                                            <button style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '500', padding: '4px 8px' }} onClick={() => handleDeleteSensor(s.id)}>Διαγραφή</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            )}


            {/* ===== TAB: ΧΡΗΣΤΕΣ ===== */}
            {activeTab === 'users' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>

                {/* --- Φόρμα Χρήστη --- */}
                <div className="glass-panel" style={{ padding: '24px', borderRadius: '12px' }}>
                    <h2 style={{ margin: '0 0 20px 0', fontSize: '1.1rem', color: 'var(--text-main)', fontWeight: '600' }}>
                        {userForm.id ? 'Επεξεργασία Χρήστη' : 'Προσθήκη Νέου Χρήστη'}
                    </h2>
                    <form onSubmit={handleUserSubmit}>
                        {/* Πεδία: Username, Password */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '500' }}>Username</label>
                                {/* Το username απενεργοποιείται κατά την επεξεργασία (δεν μπορεί να αλλάξει) */}
                                <input type="text" className="glass-input" style={{ width: '100%', padding: '10px 14px', fontSize: '0.9rem', marginBottom: 0, opacity: userForm.id ? 0.6 : 1 }} value={userForm.username} onChange={e => setUserForm({...userForm, username: e.target.value})} required disabled={!!userForm.id} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '500' }}>Κωδικός Πρόσβασης {userForm.id && '(κενό = χωρίς αλλαγή)'}</label>
                                <input type="password" className="glass-input" style={{ width: '100%', padding: '10px 14px', fontSize: '0.9rem', marginBottom: 0 }} value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})} required={!userForm.id} />
                            </div>
                        </div>
                        {/* Πεδία: Ονοματεπώνυμο, Email, Ρόλος */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '500' }}>Ονοματεπώνυμο</label>
                                <input type="text" className="glass-input" style={{ width: '100%', padding: '10px 14px', fontSize: '0.9rem', marginBottom: 0 }} value={userForm.full_name} onChange={e => setUserForm({...userForm, full_name: e.target.value})} required />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '500' }}>Email</label>
                                <input type="email" className="glass-input" style={{ width: '100%', padding: '10px 14px', fontSize: '0.9rem', marginBottom: 0 }} value={userForm.email} onChange={e => setUserForm({...userForm, email: e.target.value})} required />
                            </div>
                            <div>
                                {/* Ρόλος: επιλογή μεταξύ User και Admin (dropdown) */}
                                <label style={{ display: 'block', marginBottom: '6px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '500' }}>Ρόλος</label>
                                <select className="glass-input" style={{ width: '100%', padding: '10px 14px', fontSize: '0.9rem', cursor: 'pointer', marginBottom: 0 }} value={userForm.role} onChange={e => setUserForm({...userForm, role: e.target.value})}>
                                    <option value="user">User (Απλός Χρήστης)</option>
                                    <option value="admin">Admin (Διαχειριστής)</option>
                                </select>
                            </div>
                        </div>
                        {/* Κουμπιά */}
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                            {userForm.id && <button type="button" className="glass-btn" style={{ padding: '8px 20px', fontSize: '0.85rem' }} onClick={() => setUserForm({ id: null, username: '', password: '', full_name: '', email: '', role: 'user' })}>Ακύρωση</button>}
                            <button type="submit" className="glass-btn btn-primary" style={{ padding: '8px 24px', fontSize: '0.85rem' }}>Αποθήκευση</button>
                        </div>
                    </form>
                </div>

                {/* --- Λίστα Χρηστών --- */}
                <div className="glass-panel" style={{ padding: '24px', borderRadius: '12px', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexShrink: 0 }}>
                        <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-main)', fontWeight: '600' }}>Λίστα Υπαρχόντων Χρηστών</h3>
                        {userForm.id && <button type="button" className="glass-btn btn-primary" style={{ padding: '6px 14px', fontSize: '0.8rem' }} onClick={() => setUserForm({ id: null, username: '', password: '', full_name: '', email: '', role: 'user' })}>+ Νέος Χρήστης</button>}
                    </div>
                    <div style={{ overflowY: 'auto', flex: 1 }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr>
                                    <th style={{ textAlign: 'left', padding: '10px 14px', fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600', borderBottom: '1px solid var(--border-color)' }}>Username</th>
                                    <th style={{ textAlign: 'left', padding: '10px 14px', fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600', borderBottom: '1px solid var(--border-color)' }}>Ονοματεπώνυμο</th>
                                    <th style={{ textAlign: 'left', padding: '10px 14px', fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600', borderBottom: '1px solid var(--border-color)' }}>Email</th>
                                    <th style={{ textAlign: 'center', padding: '10px 14px', fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600', borderBottom: '1px solid var(--border-color)' }}>Ρόλος</th>
                                    <th style={{ textAlign: 'right', padding: '10px 14px', fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600', borderBottom: '1px solid var(--border-color)' }}>Ενέργειες</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(u => (
                                    <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '12px 14px', fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-main)' }}>{u.username}</td>
                                        <td style={{ padding: '12px 14px', fontSize: '0.9rem', color: 'var(--text-main)' }}>{u.full_name}</td>
                                        <td style={{ padding: '12px 14px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{u.email}</td>
                                        <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                                            <span className={u.role === 'admin' ? 'badge badge-danger' : 'badge badge-safe'}>
                                                {u.role === 'admin' ? 'ADMIN' : 'USER'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                                            {/* Επεξεργασία: γεμίζει τη φόρμα (password κενό = χωρίς αλλαγή) */}
                                            <button style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '500', padding: '4px 8px' }} onClick={() => setUserForm({id: u.id, username: u.username, password: '', full_name: u.full_name, email: u.email, role: u.role})}>Επεξεργασία</button>
                                            <button style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '500', padding: '4px 8px' }} onClick={() => handleDeleteUser(u.id)}>Διαγραφή</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            )}
        </div>
    );
};

export default Admin;
