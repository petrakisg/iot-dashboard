/**
 * History.jsx
 * 
 * Σελίδα Λεπτομερειών & Ιστορικού Αισθητήρα.
 * Ο χρήστης επιλέγει αισθητήρα (ή φτάνει μέσω κλικ στο Dashboard)
 * και βλέπει:
 *   - Μεταδεδομένα αισθητήρα (ID, περιγραφή, κατηγορίες)
 *   - Γράφημα χρονοσειράς μετρήσεων (LineChart)
 *   - Επιλογή χρονικής ανάλυσης: Ώρα, Ημέρα, Μήνας, Προσαρμοσμένο εύρος
 * 
 * Για "Μήνα" ή μεγάλα custom εύρη: ομαδοποίηση ανά ημέρα (μέσος όρος).
 * Ανανέωση αυτόματα κάθε 10 δευτερόλεπτα.
 */

import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../api/api';

const History = () => {
    const { sensorId: urlSensorId } = useParams(); // ID αισθητήρα από URL (αν υπάρχει)

    // State
    const [sensors, setSensors] = useState([]);                    // Λίστα αισθητήρων
    const [selectedSensorId, setSelectedSensorId] = useState(urlSensorId || ''); // Επιλεγμένος
    const [measurements, setMeasurements] = useState([]);          // Μετρήσεις
    const [timeRange, setTimeRange] = useState('hour');            // Χρονική ανάλυση
    const [customStart, setCustomStart] = useState(() => new Date().toISOString().split('T')[0]);
    const [customEnd, setCustomEnd] = useState(() => new Date().toISOString().split('T')[0]);
    const [hiddenLines, setHiddenLines] = useState({});            // Κρυφές γραμμές στο γράφημα

    // ===== Φόρτωση λίστας αισθητήρων =====
    useEffect(() => {
        const fetchSensors = async () => {
            const res = await api.get('/sensors');
            setSensors(res.data);
            // Αν δεν έχει επιλεγεί αισθητήρας, επιλέγουμε τον πρώτο
            if (!selectedSensorId && res.data.length > 0) {
                setSelectedSensorId(res.data[0].id.toString());
            }
        };
        fetchSensors();
    }, []);

    // ===== Φόρτωση μετρήσεων (όταν αλλάζει αισθητήρας ή timeRange) =====
    useEffect(() => {
        if (!selectedSensorId) return;

        const fetchMeasurements = async () => {
            let url = `/measurements/${selectedSensorId}?limit=200`;
            if (timeRange === 'custom' && customStart && customEnd) {
                // Για custom εύρος, ρυθμίζουμε το τέλος στο 23:59:59
                const endDate = new Date(customEnd);
                endDate.setHours(23, 59, 59, 999);
                url = `/measurements/${selectedSensorId}?startDate=${new Date(customStart).toISOString()}&endDate=${endDate.toISOString()}`;
            }
            const res = await api.get(url);
            setMeasurements(res.data);
        };

        fetchMeasurements();
        // Auto-refresh κάθε 10 δευτερόλεπτα
        const interval = setInterval(fetchMeasurements, 10000);
        return () => clearInterval(interval);
    }, [selectedSensorId, timeRange, customStart, customEnd]);

    // Εύρεση στοιχείων επιλεγμένου αισθητήρα
    const selectedSensorData = sensors.find(s => s.id.toString() === selectedSensorId);

    /**
     * getFilteredData - Φιλτράρισμα & ομαδοποίηση μετρήσεων
     * 
     * Ανάλογα με το timeRange:
     *   'hour': τελευταία ώρα
     *   'day': τελευταίες 24 ώρες
     *   'month': τελευταίος μήνας (ομαδοποίηση ανά ημέρα)
     *   'custom': προσαρμοσμένο εύρος
     */
    const getFilteredData = () => {
        const now = new Date();
        const filtered = measurements.filter(m => {
            const mDate = new Date(m.timestamp);
            const diffHours = (now - mDate) / (1000 * 60 * 60);
            
            if (timeRange === 'hour') return diffHours <= 1;
            if (timeRange === 'day') return diffHours <= 24;
            if (timeRange === 'month') return diffHours <= 24 * 30;
            if (timeRange === 'custom') return true; // Backend ήδη φιλτράρισε
            return true;
        });

        // Ομαδοποίηση ανά ημέρα αν:
        // - Επιλογή "μήνας"
        // - Custom εύρος > 2 ημερών
        let shouldGroup = false;
        if (timeRange === 'month') shouldGroup = true;
        if (timeRange === 'custom') {
            const start = new Date(customStart);
            const end = new Date(customEnd);
            const diffDays = (end - start) / (1000 * 60 * 60 * 24);
            if (diffDays > 2) shouldGroup = true;
        }

        if (shouldGroup) {
            // Ομαδοποίηση: υπολογισμός μέσου όρου ανά ημέρα & κατηγορία
            const dailyData = {};
            filtered.forEach(m => {
                const dateKey = new Date(m.timestamp).toLocaleDateString('el-GR');
                if (!dailyData[dateKey]) dailyData[dateKey] = { label: dateKey, counts: {} };
                
                if (!dailyData[dateKey].counts[m.category_name]) {
                    dailyData[dateKey].counts[m.category_name] = { sum: 0, count: 0 };
                }
                dailyData[dateKey].counts[m.category_name].sum += m.value;
                dailyData[dateKey].counts[m.category_name].count += 1;
            });
            
            return Object.values(dailyData).map(day => {
                const result = { timeLabel: day.label, isGrouped: true };
                // Μέσος όρος κάθε κατηγορίας
                Object.keys(day.counts).forEach(cat => {
                    result[cat] = parseFloat((day.counts[cat].sum / day.counts[cat].count).toFixed(2));
                });
                return result;
            });
        }

        // Χωρίς ομαδοποίηση: κανονική προβολή
        return filtered.map(m => ({
            ...m,
            timeLabel: timeRange === 'hour'
                ? new Date(m.timestamp).toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                : new Date(m.timestamp).toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit' }),
        }));
    };

    const chartData = getFilteredData();

    // ===== Ομαδοποίηση δεδομένων γραφήματος (pivot) =====
    // Μετατρέπει [{timeLabel, category_name, value}] σε [{timeLabel, Θερμοκρασία: 25, Υγρασία: 45}]
    const groupedData = [];
    chartData.forEach(m => {
        if (m.isGrouped) {
            groupedData.push(m);
        } else {
            const existing = groupedData.find(g => g.timeLabel === m.timeLabel);
            if (existing) {
                existing[m.category_name] = m.value;
            } else {
                groupedData.push({
                    timeLabel: m.timeLabel,
                    [m.category_name]: m.value
                });
            }
        }
    });

    /**
     * handleLegendClick - Toggle εμφάνισης/απόκρυψης γραμμής στο γράφημα
     * Κλικ στο Legend → κρύβει/δείχνει τη γραμμή
     */
    const handleLegendClick = (e) => {
        const { dataKey } = e;
        setHiddenLines(prev => ({ ...prev, [dataKey]: !prev[dataKey] }));
    };

    // Custom renderer για κείμενο legend (γκρι αν κρυφό)
    const renderLegendText = (value, entry) => {
        const { dataKey, color } = entry;
        const isHidden = hiddenLines[dataKey];
        return <span style={{ color: isHidden ? 'var(--text-muted)' : color }}>{value}</span>;
    };

    return (
        <div className="view-section" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            
            {/* =========================================================
                ΕΠΙΛΟΓΗ ΑΙΣΘΗΤΗΡΑ & ΜΕΤΑΔΕΔΟΜΕΝΑ
                ========================================================= */}
            <div className="card glass-panel" style={{ flexShrink: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {/* Dropdown επιλογής αισθητήρα */}
                    <div>
                        <h3 style={{ margin: '0 0 10px 0' }}>Επιλογή Αισθητήρα</h3>
                        <select 
                            className="glass-input" 
                            style={{ width: '300px', marginBottom: '10px' }}
                            value={selectedSensorId}
                            onChange={e => setSelectedSensorId(e.target.value)}
                        >
                            <option value="" disabled>Επιλέξτε αισθητήρα...</option>
                            {sensors.map(s => (
                                <option key={s.id} value={s.id}>{s.name} ({s.device_id})</option>
                            ))}
                        </select>
                    </div>

                    {/* Πληροφορίες επιλεγμένου αισθητήρα */}
                    {selectedSensorData && (
                        <div style={{ textAlign: 'right', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                            <strong>ID:</strong> {selectedSensorData.device_id} <br/>
                            <strong>Περιγραφή:</strong> {selectedSensorData.description} <br/>
                            <strong>Κατηγορίες:</strong> {selectedSensorData.category_names?.join(', ')}
                        </div>
                    )}
                </div>
            </div>

            {/* =========================================================
                ΓΡΑΦΗΜΑ ΧΡΟΝΟΣΕΙΡΑΣ
                Η εκφώνηση ζητάει: γράφημα + επιλογή χρονικής ανάλυσης
                ========================================================= */}
            <div className="card glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                {/* Header: Τίτλος + Κουμπιά χρονικής ανάλυσης */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h3 style={{ margin: 0 }}>Γράφημα Χρονοσειράς</h3>
                    
                    <div style={{ position: 'relative', display: 'flex', gap: '10px' }}>
                        {/* Κουμπιά: Ώρα, Ημέρα, Μήνας, Προσαρμοσμένο */}
                        <button className={`glass-btn ${timeRange === 'hour' ? 'btn-primary' : ''}`} onClick={() => setTimeRange('hour')}>Τελευταία Ώρα</button>
                        <button className={`glass-btn ${timeRange === 'day' ? 'btn-primary' : ''}`} onClick={() => setTimeRange('day')}>Τελευταία Μέρα</button>
                        <button className={`glass-btn ${timeRange === 'month' ? 'btn-primary' : ''}`} onClick={() => setTimeRange('month')}>Τελευταίος Μήνας</button>
                        <button className={`glass-btn ${timeRange === 'custom' ? 'btn-primary' : ''}`} onClick={() => setTimeRange('custom')}>Προσαρμοσμένο</button>
                        
                        {/* Popup επιλογής ημερομηνιών (εμφανίζεται μόνο στο "Προσαρμοσμένο") */}
                        {timeRange === 'custom' && (
                            <div className="glass-panel" style={{ 
                                position: 'absolute', top: 'calc(100% + 10px)', right: 0, 
                                display: 'flex', flexDirection: 'column', gap: '10px', 
                                padding: '15px', zIndex: 50, minWidth: '220px',
                                boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
                                border: '1px solid var(--border-color)'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Από:</label>
                                    <input type="date" className="glass-input" style={{ width: '140px', marginBottom: 0, padding: '5px 10px' }} value={customStart} onChange={(e) => setCustomStart(e.target.value)} />
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Έως:</label>
                                    <input type="date" className="glass-input" style={{ width: '140px', marginBottom: 0, padding: '5px 10px' }} value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} />
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Γράφημα (Recharts LineChart) */}
                <div className="chart-wrapper" style={{ flex: 1, minHeight: 0 }}>
                    {groupedData.length === 0 ? (
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--text-muted)' }}>
                            Δεν βρέθηκαν μετρήσεις για αυτό το χρονικό εύρος
                        </div>
                    ) : (
                        <ResponsiveContainer width="99%" height="100%" minWidth={0}>
                            <LineChart data={groupedData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis 
                                    dataKey="timeLabel" 
                                    stroke="var(--text-muted)" 
                                    minTickGap={50}
                                    tick={{ fontSize: 12 }}
                                />
                                <YAxis stroke="var(--text-muted)" />
                                <RechartsTooltip 
                                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }} 
                                    formatter={(value) => typeof value === 'number' ? value.toFixed(2) : value}
                                />
                                <Legend 
                                    onClick={handleLegendClick} 
                                    formatter={renderLegendText}
                                    wrapperStyle={{ cursor: 'pointer' }}
                                    iconType="circle"
                                />
                                {/* Γραμμή Θερμοκρασίας (κόκκινο) */}
                                <Line name="Θερμοκρασία" type="monotone" dataKey="Θερμοκρασία" stroke="var(--danger)" strokeWidth={3} dot={false} hide={hiddenLines["Θερμοκρασία"]} />
                                {/* Γραμμή Υγρασίας (πράσινο) */}
                                <Line name="Υγρασία" type="monotone" dataKey="Υγρασία" stroke="var(--success)" strokeWidth={3} dot={false} hide={hiddenLines["Υγρασία"]} />
                            </LineChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>
        </div>
    );
};

export default History;
