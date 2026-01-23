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
    const [toastMessage, setToastMessage] = React.useState("Yummy !! I love this");
    const [toastType, setToastType] = React.useState("success");
    const [showToast, setShowToast] = React.useState(false);

    // Generate next 20 days
    const weekDays = Array.from({ length: 20 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + i);
        return d;
    });

    React.useEffect(() => {
        if (user && user.id && user.targetCalories > 0) {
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
        } else {
            setLoading(false);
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
            consumedAt: new Date(new Date().getTime() - (new Date().getTimezoneOffset() * 60000)).toISOString().slice(0, -1),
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
                    let errorMessage = text;
                    try {
                        const json = JSON.parse(text);
                        if (json.message) errorMessage = json.message;
                    } catch (e) {
                        // Not JSON, keep original text
                    }
                    throw new Error(errorMessage || res.statusText);
                }
                return res.json();
            })
            .then(() => {
                setToastMessage("Yummy !! I love this");
                setToastType("success");
                setShowToast(true);
            })
            .catch(err => {
                console.error("Failed to log food", err);
                setToastMessage(err.message || "Failed to log food");
                setToastType("error");
                setShowToast(true);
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

                    {(!user || !user.targetCalories || user.targetCalories === 0) ? (
                        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: '16px', border: '1px dashed #CBD5E1' }}>
                            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🥗</div>
                            <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#0F172A', marginBottom: '8px' }}>Complete Your Profile</h3>
                            <p style={{ color: '#64748B', maxWidth: '400px', margin: '0 auto 24px' }}>
                                To get personalized meal recommendations and calorie goals, we need to know a bit more about you.
                            </p>
                            <a href="/profile" style={{
                                display: 'inline-block',
                                background: '#007AFF', color: 'white', padding: '12px 24px',
                                borderRadius: '8px', textDecoration: 'none', fontWeight: '600',
                                boxShadow: '0 4px 6px -1px rgba(0, 122, 255, 0.3)'
                            }}>
                                Setup Profile
                            </a>
                        </div>
                    ) : (
                        <>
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
                                            <div key={index} className={styles.recCard} style={{
                                                height: 'auto',
                                                padding: '0px',
                                                overflow: 'hidden',
                                                borderRadius: '16px',
                                                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                                                border: '1px solid #f1f5f9',
                                                transition: 'transform 0.2s',
                                                cursor: 'pointer',
                                                background: 'white'
                                            }}
                                                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                                                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                                            >
                                                <div style={{
                                                    width: '100%',
                                                    aspectRatio: '4/3',
                                                    position: 'relative',
                                                    backgroundColor: '#f1f5f9'
                                                }}>
                                                    {rec.imageUrl ? (
                                                        <img
                                                            src={rec.imageUrl}
                                                            alt={rec.name}
                                                            style={{
                                                                width: '100%',
                                                                height: '100%',
                                                                objectFit: 'cover'
                                                            }}
                                                            onError={(e) => {
                                                                e.target.style.display = 'none';
                                                                e.target.nextSibling.style.display = 'flex';
                                                            }}
                                                        />
                                                    ) : null}
                                                    {/* Fallback Emoji */}
                                                    <div style={{
                                                        display: rec.imageUrl ? 'none' : 'flex',
                                                        width: '100%',
                                                        height: '100%',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        fontSize: '64px',
                                                        position: 'absolute',
                                                        top: 0,
                                                        left: 0,
                                                        background: '#f8fafc'
                                                    }}>
                                                        {rec.imageEmoji}
                                                    </div>

                                                    {/* Badges Overlay */}
                                                    <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', gap: '8px' }}>
                                                        {rec.tags.includes('High Protein') && (
                                                            <span style={{
                                                                background: '#3B82F6', color: 'white',
                                                                fontSize: '10px', fontWeight: 'bold',
                                                                padding: '4px 8px', borderRadius: '4px',
                                                                textTransform: 'uppercase'
                                                            }}>
                                                                Protein Rich
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div style={{
                                                        position: 'absolute', bottom: '12px', right: '12px',
                                                        background: 'rgba(255,255,255,0.9)',
                                                        padding: '4px 8px', borderRadius: '6px',
                                                        display: 'flex', alignItems: 'center', gap: '4px',
                                                        fontSize: '12px', fontWeight: 'bold', color: '#15803D'
                                                    }}>
                                                        <span>★</span> 4.8
                                                    </div>
                                                </div>

                                                <div className={styles.recContent} style={{ padding: '16px' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '4px' }}>
                                                        <h3 className={styles.recTitle} style={{ fontSize: '16px', fontWeight: 'bold', color: '#0F172A', margin: 0, lineHeight: '1.4' }}>{rec.name}</h3>
                                                    </div>

                                                    <p style={{ fontSize: '13px', color: '#64748B', lineHeight: '1.5', margin: '0 0 16px 0', display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                        {rec.description}
                                                    </p>

                                                    <div style={{
                                                        display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px',
                                                        background: '#F8FAFC', padding: '12px', borderRadius: '12px',
                                                        marginBottom: '16px'
                                                    }}>
                                                        <div style={{ textAlign: 'center' }}>
                                                            <div style={{ fontSize: '14px', fontWeight: '700', color: '#0F172A' }}>{rec.calories}</div>
                                                            <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '500' }}>kcal</div>
                                                        </div>
                                                        <div style={{ textAlign: 'center', borderLeft: '1px solid #E2E8F0', borderRight: '1px solid #E2E8F0' }}>
                                                            <div style={{ fontSize: '14px', fontWeight: '700', color: '#0F172A' }}>{rec.protein}g</div>
                                                            <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '500' }}>Protein</div>
                                                        </div>
                                                        <div style={{ textAlign: 'center' }}>
                                                            <div style={{ fontSize: '14px', fontWeight: '700', color: '#0F172A' }}>{rec.carbs}g</div>
                                                            <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: '500' }}>Carbs</div>
                                                        </div>
                                                    </div>

                                                    <button
                                                        onClick={() => handleQuickAdd(rec)}
                                                        style={{
                                                            width: '100%',
                                                            padding: '10px',
                                                            borderRadius: '10px',
                                                            border: 'none',
                                                            background: '#0F172A',
                                                            color: 'white',
                                                            fontWeight: '600',
                                                            fontSize: '14px',
                                                            cursor: 'pointer',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                                                            transition: 'background 0.2s'
                                                        }}
                                                        onMouseEnter={e => e.currentTarget.style.background = '#1E293B'}
                                                        onMouseLeave={e => e.currentTarget.style.background = '#0F172A'}
                                                    >
                                                        <span>Add to Log</span>
                                                        <span>+</span>
                                                    </button>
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
                        </>
                    )}

                </div>
            </div>
            <Toast
                message={toastMessage}
                type={toastType}
                isVisible={showToast}
                onClose={() => setShowToast(false)}
            />
        </div>
    );
};

export default Meals;
