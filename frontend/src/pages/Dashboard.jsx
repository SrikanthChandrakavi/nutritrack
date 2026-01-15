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

    // Use user goals or defaults if not set.
    const goals = {
        calories: user?.targetCalories || 2000,
        protein: user?.targetProtein || 150,
        carbs: user?.targetCarbs || 250,
        fat: user?.targetFat || 70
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
                        <div className={styles.statTitle}><Flame size={16} /> Net Calories</div>
                        <div className={styles.statValue}>
                            {daily.calories - burnedCalories}
                        </div>
                        <div className={styles.statTarget}>of {goals.calories} kcal goal</div>
                    </div>
                    <div className={styles.statCard}>
                        <div className={styles.statTitle}><Zap size={16} /> Protein</div>
                        <div className={styles.statValue} style={{ color: '#00C896' }}>{daily.protein}g</div>
                        <div className={styles.statTarget}>of {goals.protein}g goal</div>
                    </div>
                    <div className={styles.statCard}>
                        <div className={styles.statTitle}><Droplet size={16} /> Carbs</div>
                        <div className={styles.statValue} style={{ color: '#3B82F6' }}>{daily.carbs}g</div>
                        <div className={styles.statTarget}>of {goals.carbs}g goal</div>
                    </div>
                    <div className={styles.statCard}>
                        <div className={styles.statTitle}><Activity size={16} /> Fat</div>
                        <div className={styles.statValue} style={{ color: '#F59E0B' }}>{daily.fat}g</div>
                        <div className={styles.statTarget}>of {goals.fat}g goal</div>
                    </div>
                </div>



            </div>
        </div>
    );
};

export default Dashboard;
