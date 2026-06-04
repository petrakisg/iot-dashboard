/**
 * Dashboard.jsx
 * 
 * Κεντρικός Πίνακας Ελέγχου (Dashboard).
 * Αποτελεί την αρχική σελίδα μετά τη σύνδεση.
 * 
 * Περιεχόμενα (σύμφωνα με εκφώνηση):
 *   1. Τέσσερις κάρτες σύνοψης: Ενεργοί Αισθητήρες, Θερμοκρασία, Υγρασία, Μετρήσεις
 *   2. Πίνακας αισθητήρων (κλικ → σελίδα λεπτομερειών)
 *   3. Δύο γραφήματα: PieChart κατανομής + LineChart ζωντανής ροής
 *   4. Πίνακας χρηστών (μόνο για admins)
 * 
 * Ανανεώνεται αυτόματα κάθε 5 δευτερόλεπτα μέσω setInterval.
 */

import React, { useState, useEffect, useContext } from 'react';
import {
    PieChart, Pie, Cell,
    LineChart, Line, CartesianGrid, XAxis, YAxis,
    Tooltip as RechartsTooltip, Legend, ResponsiveContainer
} from 'recharts';
import api from '../api/api';
import { AuthContext } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

// Χρώματα γραφημάτων (Θερμοκρασία: μπλε, Υγρασία: πράσινο)
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    // State: Στατιστικά από το backend (/api/stats)
    const [stats, setStats] = useState({
        sensors_count: 0,
        users_count: 0,
        category_dist: [],
        measurements_count: [],
        latest_temperature: '--',
        latest_humidity: '--',
        temp_trend: 0,
        hum_trend: 0,
        recent_temperatures: []
    });

    // State: Λίστα αισθητήρων
    const [sensors, setSensors] = useState([]);

    // Υπολογισμός συνολικών μετρήσεων
    const totalMeasurements = stats.measurements_count?.reduce(
        (acc, curr) => acc + curr.total_measurements, 0
    ) || 0;

    /**
     * loadData - Φόρτωση δεδομένων από το API
     * Καλείται κατά το mount και κάθε 5 δευτερόλεπτα
     */
    const loadData = async () => {
        try {
            // Φόρτωση στατιστικών
            const statsRes = await api.get('/stats');
            setStats(statsRes.data);

            // Φόρτωση λίστας αισθητήρων
            const sensorsRes = await api.get('/sensors');
            setSensors(sensorsRes.data);
        } catch (error) {
            console.error('Σφάλμα φόρτωσης δεδομένων:', error);
        }
    };

    // useEffect: Φόρτωση δεδομένων + auto-refresh κάθε 5 δευτερόλεπτα
    useEffect(() => {
        loadData();
        const interval = setInterval(loadData, 5000);
        return () => clearInterval(interval); // Cleanup
    }, [user]);

    return (
        <div className="view-section">

            {/* =========================================================
                ΚΑΡΤΕΣ ΣΥΝΟΨΗΣ (4 κάρτες σε grid)
                Η εκφώνηση ζητάει τουλάχιστον 4 κάρτες σύνοψης
                ========================================================= */}
            <div className="metrics-row">

                {/* Κάρτα 1: Ενεργοί Αισθητήρες */}
                <div className="card glass-panel hover-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div className="metric-label">Ενεργοί Αισθητήρες</div>
                    </div>
                    <div className="metric-value">{stats.sensors_count}</div>
                </div>

                {/* Κάρτα 2: Τρέχουσα Θερμοκρασία */}
                <div className="card glass-panel hover-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div className="metric-label">Τρέχουσα Θερμοκρασία</div>
                    </div>
                    <div className="metric-value" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {stats.latest_temperature !== '--'
                            ? `${parseFloat(stats.latest_temperature).toFixed(1)}°C`
                            : '--'}
                        {/* Τάση: βελάκι πάνω/κάτω αν άλλαξε η τιμή */}
                        {stats.temp_trend !== 0 && stats.latest_temperature !== '--' && (
                            <span style={{
                                fontSize: '0.75rem', fontWeight: '700', padding: '2px 8px', borderRadius: '20px',
                                backgroundColor: stats.temp_trend > 0 ? 'var(--danger-light)' : 'var(--success-light)',
                                color: stats.temp_trend > 0 ? 'var(--danger)' : 'var(--success)'
                            }}>
                                {stats.temp_trend > 0 ? '↑' : '↓'} {Math.abs(stats.temp_trend)}°C
                            </span>
                        )}
                    </div>
                </div>

                {/* Κάρτα 3: Τρέχουσα Υγρασία */}
                <div className="card glass-panel hover-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div className="metric-label">Τρέχουσα Υγρασία</div>
                    </div>
                    <div className="metric-value" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {stats.latest_humidity !== '--'
                            ? `${parseFloat(stats.latest_humidity).toFixed(1)}%`
                            : '--'}
                        {stats.hum_trend !== 0 && stats.latest_humidity !== '--' && (
                            <span style={{
                                fontSize: '0.75rem', fontWeight: '700', padding: '2px 8px', borderRadius: '20px',
                                backgroundColor: stats.hum_trend > 0 ? 'var(--primary-light)' : 'var(--warning-light)',
                                color: stats.hum_trend > 0 ? 'var(--primary)' : 'var(--warning)'
                            }}>
                                {stats.hum_trend > 0 ? '↑' : '↓'} {Math.abs(stats.hum_trend)}%
                            </span>
                        )}
                    </div>
                </div>

                {/* Κάρτα 4: Συνολικές Μετρήσεις */}
                <div className="card glass-panel hover-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div className="metric-label">Συνολικές Μετρήσεις</div>
                    </div>
                    <div className="metric-value">{totalMeasurements}</div>
                </div>
            </div>


            {/* =========================================================
                ΠΙΝΑΚΑΣ ΑΙΣΘΗΤΗΡΩΝ
                Κλικ σε γραμμή → Σελίδα λεπτομερειών/ιστορικού αισθητήρα
                ========================================================= */}
            <div className="chart-card glass-panel hover-card" style={{ marginBottom: '0' }}>
                <h3 style={{ marginTop: 0, marginBottom: '10px', fontSize: '1rem' }}>
                    Κατάλογος Αισθητήρων
                </h3>
                <div style={{ overflowX: 'auto', overflowY: 'auto', maxHeight: '200px' }}>
                    <table style={{ fontSize: '0.85rem' }}>
                        <thead>
                            <tr>
                                <th style={{ padding: '8px' }}>ID Συσκευής</th>
                                <th style={{ padding: '8px' }}>Αισθητήρας</th>
                                <th style={{ padding: '8px' }}>Κατηγορίες</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sensors.map(sensor => (
                                <tr
                                    key={sensor.id}
                                    onClick={() => navigate(`/history/${sensor.id}`)}
                                    style={{ cursor: 'pointer' }}
                                    className="hover-card"
                                >
                                    <td style={{ fontWeight: 'bold', padding: '8px' }}>{sensor.device_id}</td>
                                    <td style={{ padding: '8px' }}>{sensor.name}</td>
                                    <td style={{ padding: '8px' }}>
                                        {sensor.category_names?.join(', ')}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>


            {/* =========================================================
                ΓΡΑΦΗΜΑΤΑ (2 γραφήματα σε 2 στήλες)
                Η εκφώνηση ζητάει 2 γραφήματα
                ========================================================= */}
            <div style={{ display: 'flex', gap: '15px' }}>

                {/* Γράφημα 1: Κατανομή Αισθητήρων ανά Κατηγορία (PieChart) */}
                <div className="chart-card glass-panel hover-card" style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={{ marginTop: 0, fontSize: '1rem' }}>Κατανομή Αισθητήρων</h3>
                    <div style={{ height: '200px', width: '100%', minWidth: 0 }}>
                        <ResponsiveContainer width="99%" height={200}>
                            <PieChart>
                                <Pie
                                    data={stats.category_dist.filter(d => d.count > 0)}
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={70}
                                    innerRadius={40}
                                    paddingAngle={5}
                                    dataKey="count"
                                    nameKey="name"
                                    stroke="none"
                                >
                                    {stats.category_dist.filter(d => d.count > 0).map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <RechartsTooltip
                                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.8rem' }}
                                />
                                <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '0.85rem' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Γράφημα 2: Ζωντανή Ροή Μετρήσεων (LineChart) */}
                <div className="chart-card glass-panel hover-card" style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={{ marginTop: 0, fontSize: '1rem' }}>Ζωντανή Ροή Μετρήσεων</h3>
                    <div style={{ height: '200px', width: '100%', minWidth: 0 }}>
                        <ResponsiveContainer width="99%" height={200}>
                            <LineChart data={stats.recent_temperatures || []}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="timeLabel" stroke="var(--text-muted)" fontSize={10} />
                                {/* Άξονας Y αριστερά: Θερμοκρασία */}
                                <YAxis yAxisId="left" stroke="var(--text-muted)" domain={['auto', 'auto']} fontSize={10} width={30} tickFormatter={(val) => Math.round(val)} />
                                {/* Άξονας Y δεξιά: Υγρασία */}
                                <YAxis yAxisId="right" orientation="right" stroke="var(--text-muted)" domain={['auto', 'auto']} fontSize={10} width={30} tickFormatter={(val) => Math.round(val)} />
                                <RechartsTooltip
                                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.8rem' }}
                                />
                                <Legend wrapperStyle={{ paddingTop: '5px', fontSize: '0.85rem' }} iconType="circle" />
                                <Line yAxisId="left" type="monotone" dataKey="temp" stroke="var(--danger)" strokeWidth={2} dot={false} name="Θερμοκρασία (°C)" />
                                <Line yAxisId="right" type="monotone" dataKey="hum" stroke="var(--success)" strokeWidth={2} dot={false} name="Υγρασία (%)" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>


        </div>
    );
};

export default Dashboard;
