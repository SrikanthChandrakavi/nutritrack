import React, { useEffect, useState } from 'react';
import styles from './Hero.module.css';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../config';

const Hero = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [daily, setDaily] = useState(null);
    const [recommendations, setRecommendations] = useState([]);
    const [burnedCalories, setBurnedCalories] = useState(0);

    useEffect(() => {
        if (user && user.id) {
            // Fetch Daily Summary
            fetch(`${API_BASE_URL}/api/nutrition/daily/${user.id}`)
                .then(res => res.json())
                .then(data => setDaily(data))
                .catch(err => console.error("Failed to fetch daily summary", err));

            // Fetch Burned Calories (User Profile)
            fetch(`${API_BASE_URL}/api/users/${user.id}`)
                .then(res => res.json())
                .then(data => setBurnedCalories(data.burnedCalories || 0))
                .catch(err => console.error("Failed to fetch user stats", err));

            // Fetch Recommendations
            fetch(`${API_BASE_URL}/api/nutrition/recommendations/${user.id}`)
                .then(res => res.json())
                .then(data => setRecommendations(data.slice(0, 3))) // Top 3
                .catch(err => console.error("Failed to fetch recommendations", err));
        }
    }, [user]);

    // Mock data for logged out users
    const displayConsumed = daily ? daily.calories : 1250;
    const displayBurned = burnedCalories;
    const netCalories = displayConsumed - displayBurned;

    const targetCalories = user ? user.targetCalories : 2100;
    // Progress based on Net Calories vs Target
    const progress = Math.min((netCalories / targetCalories) * 100, 100);

    const displayProtein = daily ? daily.protein : 85;
    const displayCarbs = daily ? daily.carbs : 125;
    const displayFat = daily ? daily.fat : 42;

    const displayRecs = recommendations.length > 0 ? recommendations : [
        { name: "Avocado Toast", calories: 350, imageEmoji: "🥑" },
        { name: "Grilled Chicken Salad", calories: 420, imageEmoji: "🥗" },
        { name: "Greek Yogurt", calories: 180, imageEmoji: "🍎" }
    ];

    return (
        <section className={styles.hero}>
            <div className={`container ${styles.container}`}>

                {/* Left Side */}
                <div className={styles.content}>
                    <span className={styles.tagline}>#1 Smart Nutrition Tracking Platform</span>
                    <h1 className={styles.headline}>
                        Nutrition tracking for <span className={styles.highlight}>real life</span>
                    </h1>
                    <p className={styles.subtitle}>
                        {user
                            ? `Welcome back, ${user.username || 'User'}! You're on track to meet your ${user.fitnessGoal ? user.fitnessGoal.replace('_', ' ').toLowerCase() : 'health'} goals.`
                            : "Achieve your health goals with our AI-powered food diary, personalized meal recommendations, and seamless progress tracking."
                        }
                    </p>
                    <button
                        className="btn btn-primary"
                        style={{ padding: '16px 36px', fontSize: '18px' }}
                        onClick={() => navigate(user ? '/dashboard' : '/signup')}
                    >
                        {user ? "GO TO DASHBOARD" : "START TODAY"}
                    </button>
                </div>

                {/* Right Side - App Mockup */}
                <div className={styles.visual}>
                    <div className={styles.mockup}>
                        <div className={styles.mockupHeader}>
                            <span className={styles.date}>Today</span>
                            <span>{user ? "👤" : "👤"}</span>
                        </div>

                        {/* Calories Card */}
                        <div className={styles.card}>
                            <div className={styles.progressLabel}>
                                <span>Net Calories</span>
                                <span>{netCalories} / {targetCalories}</span>
                            </div>
                            <div className={styles.progressBar}>
                                <div className={styles.progressFill} style={{ width: `${progress}%` }}></div>
                            </div>
                            <div className={styles.macroStats}>
                                <div className={styles.macro}>
                                    <span className={styles.macroValue}>{displayCarbs}g</span>
                                    <span className={styles.macroLabel}>Carbs</span>
                                </div>
                                <div className={styles.macro}>
                                    <span className={styles.macroValue}>{displayProtein}g</span>
                                    <span className={styles.macroLabel}>Protein</span>
                                </div>
                                <div className={styles.macro}>
                                    <span className={styles.macroValue}>{displayFat}g</span>
                                    <span className={styles.macroLabel}>Fat</span>
                                </div>
                            </div>
                        </div>

                        {/* Meals List */}
                        <div style={{ marginTop: '24px' }}>
                            {displayRecs.map((rec, index) => (
                                <div className={styles.mealItem} key={index}>
                                    <div className={styles.mealIcon}>{rec.imageEmoji || '🍽️'}</div>
                                    <div className={styles.mealText}>
                                        <span className={styles.mealName}>{rec.name}</span>
                                        <span className={styles.mealCals}>{rec.calories} kcal</span>
                                    </div>
                                    <span>+</span>
                                </div>
                            ))}
                        </div>

                    </div>
                </div>

            </div>
        </section>
    );
};

export default Hero;
