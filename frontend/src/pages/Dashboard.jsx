import React, { useEffect } from 'react';
import { Plus, Zap, Flame, Droplet, Activity } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import styles from './Dashboard.module.css';
import StepTracker from '../components/StepTracker/StepTracker';
import { API_BASE_URL } from '../config';

const Dashboard = () => {
    const { user } = useAuth();
    const [daily, setDaily] = React.useState({ calories: 0, protein: 0, carbs: 0, fat: 0 });
    const [burnedCalories, setBurnedCalories] = React.useState(0);


    useEffect(() => {
        if (user && user.id) {
            // Fetch Daily Summary
            fetch(`${API_BASE_URL}/api/nutrition/daily/${user.id}`)
                .then(res => res.json())
                .then(data => setDaily(data))
                .catch(err => console.error("Failed to fetch daily summary", err));
        }
    }, [user]);

    // Use user goals or defaults (0 if not set)
    const goals = {
        calories: user?.targetCalories || 0,
        protein: user?.targetProtein || 0,
        carbs: user?.targetCarbs || 0,
        fat: user?.targetFat || 0
    };

    return (
        <div className={styles.dashboard}>
            <div className="container">

                <header className={styles.header}>
                    <h1 className={styles.welcome}>Hello, {user ? user.username : 'Guest'}! 👋</h1>
                    <p className={styles.date}>Today, Jan 10</p>
                </header>

                {/* Step Tracker */}
                <StepTracker onBurnedUpdate={setBurnedCalories} />

                {/* Stats Grid */}
                <div className={styles.statsGrid}>
                    <div className={styles.statCard}>
                        <div className={styles.statTitle}><Flame size={16} color="#ef4444" /> Net Calories</div>
                        <div className={styles.statValue}>
                            {daily.calories - burnedCalories}
                        </div>
                        <div className={styles.statTarget}>
                            {goals.calories > 0 ? (
                                (daily.calories - burnedCalories) >= goals.calories ?
                                    <span style={{ color: '#ef4444', fontWeight: 'bold' }}>Sufficient Intake Reached</span> :
                                    `of ${goals.calories} kcal goal`
                            ) : (
                                <span style={{ color: '#94A3B8', fontSize: '12px' }}>Set goal in profile</span>
                            )}
                        </div>
                        <div className={styles.progressBar}>
                            <div className={styles.progressFill} style={{ width: `${goals.calories > 0 ? Math.min(((daily.calories - burnedCalories) / goals.calories) * 100, 100) : 0}%`, background: '#ef4444' }}></div>
                        </div>
                    </div>
                    <div className={styles.statCard}>
                        <div className={styles.statTitle}><Zap size={16} color="#10b981" /> Protein</div>
                        <div className={styles.statValue} style={{ color: '#10b981' }}>{daily.protein}g</div>
                        <div className={styles.statTarget}>
                            {goals.protein > 0 ? (
                                daily.protein >= goals.protein ?
                                    <span style={{ color: '#10b981', fontWeight: 'bold' }}>Goal Reached!</span> :
                                    `of ${goals.protein}g goal`
                            ) : (
                                <span style={{ color: '#94A3B8', fontSize: '12px' }}>Set goal in profile</span>
                            )}
                        </div>
                        <div className={styles.progressBar}>
                            <div className={styles.progressFill} style={{ width: `${goals.protein > 0 ? Math.min((daily.protein / goals.protein) * 100, 100) : 0}%`, background: '#10b981' }}></div>
                        </div>
                    </div>
                    <div className={styles.statCard}>
                        <div className={styles.statTitle}><Droplet size={16} color="#3b82f6" /> Carbs</div>
                        <div className={styles.statValue} style={{ color: '#3b82f6' }}>{daily.carbs}g</div>
                        <div className={styles.statTarget}>
                            {goals.carbs > 0 ? (
                                daily.carbs >= goals.carbs ?
                                    <span style={{ color: '#3b82f6', fontWeight: 'bold' }}>Goal Reached!</span> :
                                    `of ${goals.carbs}g goal`
                            ) : (
                                <span style={{ color: '#94A3B8', fontSize: '12px' }}>Set goal in profile</span>
                            )}
                        </div>
                        <div className={styles.progressBar}>
                            <div className={styles.progressFill} style={{ width: `${goals.carbs > 0 ? Math.min((daily.carbs / goals.carbs) * 100, 100) : 0}%`, background: '#3b82f6' }}></div>
                        </div>
                    </div>
                    <div className={styles.statCard}>
                        <div className={styles.statTitle}><Activity size={16} color="#f59e0b" /> Fat</div>
                        <div className={styles.statValue} style={{ color: '#f59e0b' }}>{daily.fat}g</div>
                        <div className={styles.statTarget}>
                            {goals.fat > 0 ? (
                                daily.fat >= goals.fat ?
                                    <span style={{ color: '#f59e0b', fontWeight: 'bold' }}>Goal Reached!</span> :
                                    `of ${goals.fat}g goal`
                            ) : (
                                <span style={{ color: '#94A3B8', fontSize: '12px' }}>Set goal in profile</span>
                            )}
                        </div>
                        <div className={styles.progressBar}>
                            <div className={styles.progressFill} style={{ width: `${goals.fat > 0 ? Math.min((daily.fat / goals.fat) * 100, 100) : 0}%`, background: '#f59e0b' }}></div>
                        </div>
                    </div>
                </div>



            </div>
        </div>
    );
};

export default Dashboard;
