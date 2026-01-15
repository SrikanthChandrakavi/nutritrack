import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import styles from './Dashboard.module.css'; // Reusing dashboard styles for consistency
import { ChefHat, Leaf, Flame, Heart } from 'lucide-react';
import Toast from '../components/Toast/Toast';
import { API_BASE_URL } from '../config';

const Meals = () => {
    const { user } = useAuth();
    const [recommendations, setRecommendations] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [activeType, setActiveType] = React.useState('Breakfast');
    const [selectedDate, setSelectedDate] = React.useState(new Date());
    const [showToast, setShowToast] = React.useState(false);

    // Generate next 20 days
    const weekDays = Array.from({ length: 20 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + i);
        return d;
    });

    React.useEffect(() => {
        if (user && user.id) {
            setLoading(true);
            const dateStr = selectedDate.toISOString().split('T')[0];
            fetch(`${API_BASE_URL}/api/nutrition/recommendations/${user.id}?date=${dateStr}`)
                .then(res => res.json())
                .then(data => {
                    setRecommendations(data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error("Failed to fetch recommendations", err);
                    setLoading(false);
                });
        }
    }, [user, selectedDate]);

    const [activeMealType, setActiveMealType] = useState('Breakfast');

    const getGoalLabel = () => {
        if (!user) return "";
        return user.fitnessGoal ? user.fitnessGoal.replace('_', ' ') : "Healthy Living";
    };

    const handleQuickAdd = (food) => {
        if (!user) return;

        const logEntry = {
            user: { id: user.id },
            calories: food.calories,
            protein: food.protein,
            carbs: food.carbs,
            fat: food.fat,
            consumedAt: new Date().toISOString(),
            meal: {
                name: food.name,
                calories: food.calories,
                protein: food.protein,
                carbs: food.carbs,
                fat: food.fat
            }
        };

        fetch(`${API_BASE_URL}/api/nutrition/log`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(logEntry)
        })
            .then(async res => {
                if (!res.ok) {
                    const text = await res.text();
                    throw new Error(text || res.statusText);
                }
                return res.json();
            })
            .then(() => {
                setShowToast(true);
            })
            .catch(err => {
                console.error("Failed to log food", err);
                alert(`Failed to log food: ${err.message}`);
            });
    };

    return (
        <div className={styles.dashboard}>
            <div className="container">
                <header className={styles.header}>
                    <h1 className={styles.title}>Your Meal Plan 📅</h1>
                    <p className={styles.subtitle}>Personalized recommendations for your {getGoalLabel()} goal</p>
                </header>

                {/* Day Selector */}
                <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '16px', marginBottom: '16px' }}>
                    {weekDays.map((day, i) => {
                        const isSelected = day.toDateString() === selectedDate.toDateString();
                        const dayName = day.toLocaleDateString('en-US', { weekday: 'short' });
                        const dayNum = day.getDate();

                        return (
                            <button
                                key={i}
                                onClick={() => setSelectedDate(day)}
                                style={{
                                    flex: '0 0 auto',
                                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                                    width: '60px', height: '70px',
                                    borderRadius: '12px',
                                    border: isSelected ? 'none' : '1px solid #E2E8F0',
                                    background: isSelected ? '#0F172A' : 'white',
                                    color: isSelected ? 'white' : '#64748B',
                                    cursor: 'pointer', transition: 'all 0.2s'
                                }}
                            >
                                <span style={{ fontSize: '12px', fontWeight: 'bold' }}>{dayName}</span>
                                <span style={{ fontSize: '18px', fontWeight: 'bold' }}>{dayNum}</span>
                            </button>
                        );
                    })}
                </div>

                <div style={{ marginBottom: '20px' }}>
                    <h2 className={styles.sectionTitle} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <ChefHat size={24} color="#0F172A" />
                        Chef's Smart Picks
                    </h2>

                    {/* Meal Type Tabs */}
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', overflowX: 'auto', paddingBottom: '4px' }}>
                        {['Breakfast', 'Lunch', 'Dinner', 'Snack'].map(type => (
                            <button
                                key={type}
                                onClick={() => setActiveMealType(type)}
                                style={{
                                    padding: '10px 20px',
                                    borderRadius: '24px',
                                    border: 'none',
                                    background: activeMealType === type ? '#007AFF' : 'white',
                                    color: activeMealType === type ? 'white' : '#64748B',
                                    fontWeight: '600',
                                    fontSize: '14px',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    boxShadow: activeMealType === type ? '0 4px 6px -1px rgba(0, 122, 255, 0.2)' : '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
                                }}
                            >
                                {type}
                            </button>
                        ))}
                    </div>

                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#94A3B8' }}>Loading delicious options...</div>
                    ) : (
                        <div className={styles.recGrid}>
                            {recommendations.filter(rec => rec.mealType === activeMealType).length > 0 ? (
                                recommendations.filter(rec => rec.mealType === activeMealType).map((rec, index) => (
                                    <div key={index} className={styles.recCard} style={{ height: 'auto', padding: '20px' }}>
                                        <div style={{ fontSize: '48px', marginBottom: '12px' }}>{rec.imageEmoji}</div>
                                        <div className={styles.recContent}>
                                            <div className={styles.recTags}>
                                                {rec.tags.map(tag => (
                                                    <span key={tag} className={styles.tag}
                                                        style={{
                                                            background: tag === 'High Protein' ? '#DAF0FF' :
                                                                tag === 'Vegetarian' ? '#DCFCE7' : '#F1F5F9',
                                                            color: tag === 'High Protein' ? '#0369A1' :
                                                                tag === 'Vegetarian' ? '#15803D' : '#475569'
                                                        }}>
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                            <h3 className={styles.recTitle} style={{ marginTop: '10px' }}>{rec.name}</h3>
                                            <p style={{ fontSize: '13px', color: '#64748B', lineHeight: '1.4', marginBottom: '12px' }}>
                                                {rec.description}
                                            </p>
                                            <div className={styles.recMeta} style={{ background: '#F8FAFC', padding: '10px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                <div style={{ display: 'flex', gap: '12px' }}>
                                                    <div style={{ textAlign: 'center' }}>
                                                        <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#0F172A' }}>{rec.calories}</div>
                                                        <div style={{ fontSize: '10px', color: '#94A3B8' }}>Kcal</div>
                                                    </div>
                                                    <div style={{ textAlign: 'center' }}>
                                                        <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#00C896' }}>{rec.protein}g</div>
                                                        <div style={{ fontSize: '10px', color: '#94A3B8' }}>Prot</div>
                                                    </div>
                                                    <div style={{ textAlign: 'center' }}>
                                                        <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#3B82F6' }}>{rec.carbs}g</div>
                                                        <div style={{ fontSize: '10px', color: '#94A3B8' }}>Carb</div>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => handleQuickAdd(rec)}
                                                    style={{
                                                        width: '32px', height: '32px', borderRadius: '50%', border: 'none',
                                                        background: '#0F172A', color: 'white', cursor: 'pointer',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px',
                                                        marginLeft: '8px'
                                                    }}
                                                    title="Eat this"
                                                >
                                                    +
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))) : (
                                <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', background: 'white', borderRadius: '12px' }}>
                                    <p style={{ color: '#64748B', marginBottom: '8px' }}>No specific recommendations for {activeMealType} yet.</p>
                                    <p style={{ fontSize: '12px', color: '#94A3B8' }}>Try adjusting your preferences or check back later!</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
            <Toast
                message="Yummy !! I love this"
                isVisible={showToast}
                onClose={() => setShowToast(false)}
            />
        </div>
    );
};

export default Meals;
