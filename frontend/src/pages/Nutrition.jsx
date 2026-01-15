import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import styles from './Nutrition.module.css';
import { API_BASE_URL } from '../config';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Utensils, TrendingUp, PieChart as PieIcon } from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const Nutrition = () => {
    const { user } = useAuth();
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [chartData, setChartData] = useState([]);
    const [macroData, setMacroData] = useState([]);

    useEffect(() => {
        if (user && user.id) {
            setLoading(true);
            fetch(`${API_BASE_URL}/api/nutrition/logs/${user.id}`)
                .then(res => res.json())
                .then(data => {
                    // Sort by newest first
                    const sorted = data.sort((a, b) => new Date(b.consumedAt) - new Date(a.consumedAt));
                    setLogs(sorted);
                    processChartData(sorted);
                    setLoading(false);
                })
                .catch(err => {
                    console.error("Failed to fetch logs", err);
                    setLoading(false);
                });
        }
    }, [user]);

    const processChartData = (data) => {
        // 1. Line Chart: Group by Date (Last 7 Days)
        const last7Days = new Map();
        const today = new Date(); // use local time

        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(today.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            last7Days.set(dateStr, { date: d.toLocaleDateString('en-US', { weekday: 'short' }), calories: 0, protein: 0 });
        }

        let totalProtein = 0;
        let totalCarbs = 0;
        let totalFat = 0;

        data.forEach(log => {
            const dateStr = log.consumedAt.split('T')[0];

            // For Trend Chart
            if (last7Days.has(dateStr)) {
                const entry = last7Days.get(dateStr);
                entry.calories += log.calories || 0;
                entry.protein += log.protein || 0;
            }

            // For Pie Chart (All time or filtered, here using all loaded data for simplicity)
            totalProtein += log.protein || 0;
            totalCarbs += log.carbs || 0;
            totalFat += log.fat || 0;
        });

        setChartData(Array.from(last7Days.values()));

        setMacroData([
            { name: 'Protein', value: totalProtein },
            { name: 'Carbs', value: totalCarbs },
            { name: 'Fat', value: totalFat },
        ]);
    };

    // Group logs by date for the list view
    const groupedLogs = logs.reduce((acc, log) => {
        const date = new Date(log.consumedAt).toDateString();
        if (!acc[date]) acc[date] = [];
        acc[date].push(log);
        return acc;
    }, {});

    if (loading) return <div className="container">Loading nutrition history...</div>;

    return (
        <div className={styles.dashboard}> {/* Reuse or specific style */}
            <div className={styles.container}>
                <header className={styles.header}>
                    <h1 className={styles.title}>Nutrition Analytics 📊</h1>
                    <p className={styles.subtitle}>Track your comprehensive nutritional journey</p>
                </header>

                <div className={styles.chartsGrid}>
                    {/* Calorie Trend Chart */}
                    <div className={styles.chartCard} style={{ gridColumn: 'span 2' }}>
                        <div className={styles.cardTitle}>
                            <TrendingUp size={20} color="#3B82F6" />
                            Calorie Trend (Last 7 Days)
                        </div>
                        <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer>
                                <AreaChart data={chartData}>
                                    <defs>
                                        <linearGradient id="colorCal" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8} />
                                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <XAxis dataKey="date" />
                                    <YAxis />
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                    />
                                    <Area type="monotone" dataKey="calories" stroke="#3B82F6" fillOpacity={1} fill="url(#colorCal)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Macro Distribution */}
                    <div className={styles.chartCard} style={{ gridColumn: 'span 1' }}>
                        <div className={styles.cardTitle}>
                            <PieIcon size={20} color="#10B981" />
                            Macro Distribution
                        </div>
                        <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie
                                        data={macroData}
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {macroData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '10px' }}>
                                {macroData.map((entry, index) => (
                                    <div key={entry.name} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}>
                                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS[index] }}></div>
                                        {entry.name}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className={styles.journalSection}>
                    <h2 className={styles.cardTitle}><Utensils size={20} /> Food Journal</h2>

                    {Object.keys(groupedLogs).length === 0 ? (
                        <p style={{ color: '#94a3b8', textAlign: 'center', padding: '40px' }}>No meals logged yet. Go to Meals page to add some!</p>
                    ) : (
                        Object.entries(groupedLogs).map(([date, dayLogs]) => (
                            <div key={date} className={styles.dateGroup}>
                                <div className={styles.dateHeader}>{date}</div>
                                {dayLogs.map((log) => (
                                    <div key={log.id} className={styles.logItem}>
                                        <div className={styles.foodInfo}>
                                            <div className={styles.foodIcon}>
                                                {/* Simple logic to pick an icon or just generic */}
                                                🍽️
                                            </div>
                                            <div>
                                                <div className={styles.foodName}>{log.meal ? log.meal.name : 'Unknown Item'}</div>
                                                <div className={styles.foodTime}>{new Date(log.consumedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                            </div>
                                        </div>
                                        <div className={styles.macros}>
                                            <div className={styles.macroTag} style={{ color: '#3B82F6', background: '#EFF6FF' }}>
                                                <span className={styles.macroValue}>{log.calories}</span>
                                                <span className={styles.macroLabel}>Kcal</span>
                                            </div>
                                            <div className={styles.macroTag} style={{ color: '#10B981', background: '#ECFDF5' }}>
                                                <span className={styles.macroValue}>{log.protein}g</span>
                                                <span className={styles.macroLabel}>Prot</span>
                                            </div>
                                            <div className={styles.macroTag} style={{ color: '#F59E0B', background: '#FFFBEB' }}>
                                                <span className={styles.macroValue}>{log.carbs}g</span>
                                                <span className={styles.macroLabel}>Carb</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default Nutrition;
