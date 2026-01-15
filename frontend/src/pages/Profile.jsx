import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import styles from './Auth.module.css';

const Profile = () => {
    const { user, updateUser } = useAuth();
    const [formData, setFormData] = useState({
        age: '',
        gender: 'MALE',
        height: '',
        weight: '',
        activityLevel: 'SEDENTARY',
        fitnessGoal: 'MAINTENANCE',
        dietPreference: 'NORMAL',
        healthCondition: 'NONE'
    });
    const [status, setStatus] = useState('');

    useEffect(() => {
        if (user) {
            setFormData({
                age: user.age || '',
                gender: user.gender || 'MALE',
                height: user.height || '',
                weight: user.weight || '',
                activityLevel: user.activityLevel || 'SEDENTARY',
                fitnessGoal: user.fitnessGoal || 'MAINTENANCE',
                dietPreference: user.dietPreference || 'NORMAL',
                fitnessGoal: user.fitnessGoal || 'MAINTENANCE',
                dietPreference: user.dietPreference || 'NORMAL',
                healthCondition: user.healthCondition || 'NONE',
                profilePicture: user.profilePicture || ''
            });
        }
    }, [user]);

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const uploadData = new FormData();
        uploadData.append('file', file);

        try {
            setStatus('Uploading image...');
            const res = await fetch('http://localhost:8080/api/upload', {
                method: 'POST',
                body: uploadData
            });

            if (!res.ok) throw new Error('Upload failed');

            const data = await res.json();
            setFormData(prev => ({ ...prev, profilePicture: data.url }));
            setStatus('Image uploaded! Click Save to apply.');
        } catch (err) {
            console.error(err);
            setStatus('Failed to upload image.');
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('Calculating & Saving...');

        const payload = {
            age: parseInt(formData.age),
            gender: formData.gender,
            height: parseFloat(formData.height),
            weight: parseFloat(formData.weight),
            activityLevel: formData.activityLevel,
            fitnessGoal: formData.fitnessGoal,
            dietPreference: formData.dietPreference,
            fitnessGoal: formData.fitnessGoal,
            dietPreference: formData.dietPreference,
            healthCondition: formData.healthCondition,
            profilePicture: formData.profilePicture
        };

        const success = await updateUser(payload);
        if (success) {
            setStatus('Profile updated! Goals recalculated.');
        } else {
            setStatus('Failed to update profile.');
        }
    };

    if (!user) return <div className="container" style={{ padding: '40px' }}>Please log in.</div>;

    return (
        <div className={styles.authContainer} style={{ alignItems: 'flex-start', paddingTop: '40px' }}>
            <div className={styles.authCard} style={{ maxWidth: '600px' }}>
                <h2 className={styles.title}>Your Profile</h2>
                <p className={styles.subtitle}>Update your details to auto-calculate nutrition goals.</p>

                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '30px' }}>
                        <div style={{
                            width: '100px', height: '100px', borderRadius: '50%', overflow: 'hidden',
                            background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            border: '3px solid #E2E8F0'
                        }}>
                            {formData.profilePicture ? (
                                <img src={formData.profilePicture} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                                <span style={{ fontSize: '32px', color: '#CBD5E1' }}>?</span>
                            )}
                        </div>
                        <div>
                            <label className={styles.label} style={{ marginBottom: '8px', display: 'block' }}>Profile Photo</label>
                            <input type="file" onChange={handleFileChange} accept="image/*" className={styles.input} style={{ padding: '8px' }} />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Age</label>
                            <input type="number" name="age" className={styles.input} value={formData.age} onChange={handleChange} required />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Gender</label>
                            <select name="gender" className={styles.input} value={formData.gender} onChange={handleChange}>
                                <option value="MALE">Male</option>
                                <option value="FEMALE">Female</option>
                            </select>
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Height (cm)</label>
                            <input type="number" name="height" className={styles.input} value={formData.height} onChange={handleChange} required placeholder="175" />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Weight (kg)</label>
                            <input type="number" name="weight" className={styles.input} value={formData.weight} onChange={handleChange} required placeholder="70" />
                        </div>
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>Activity Level</label>
                        <select name="activityLevel" className={styles.input} value={formData.activityLevel} onChange={handleChange}>
                            <option value="SEDENTARY">Sedentary (Little to no exercise)</option>
                            <option value="LIGHTLY_ACTIVE">Lightly Active (1-3 days/week)</option>
                            <option value="MODERATELY_ACTIVE">Moderately Active (3-5 days/week)</option>
                            <option value="VERY_ACTIVE">Very Active (6-7 days/week)</option>
                        </select>
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>Fitness Goal</label>
                        <select name="fitnessGoal" className={styles.input} value={formData.fitnessGoal} onChange={handleChange}>
                            <option value="FAT_LOSS">Fat Loss</option>
                            <option value="WEIGHT_LOSS">Weight Loss</option>
                            <option value="MUSCLE_GAIN">Muscle Gain</option>
                            <option value="MAINTENANCE">Maintenance</option>
                        </select>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Diet Preference</label>
                            <select name="dietPreference" className={styles.input} value={formData.dietPreference} onChange={handleChange}>
                                <option value="NORMAL">Normal</option>
                                <option value="HIGH_PROTEIN">High Protein</option>
                                <option value="LOW_CARB">Low Carb</option>
                                <option value="VEGETARIAN">Vegetarian</option>
                            </select>
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Health Condition</label>
                            <select name="healthCondition" className={styles.input} value={formData.healthCondition} onChange={handleChange}>
                                <option value="NONE">None</option>
                                <option value="DIABETIC">Diabetic</option>
                                <option value="CARDIAC">Cardiac</option>
                            </select>
                        </div>
                    </div>

                    <button type="submit" className={`btn btn-primary ${styles.submitBtn}`}>
                        Calculate & Save Goals
                    </button>

                    {status && <p style={{ textAlign: 'center', marginTop: '12px', color: status.includes('updated') ? 'green' : 'red', fontWeight: '600' }}>{status}</p>}
                </form>

                {/* Live Preview of Calculated Goals if available */}
                {user && user.targetCalories && (
                    <div style={{ marginTop: '32px', padding: '20px', background: '#F0F9FF', borderRadius: '12px', border: '1px solid #BAE6FD' }}>
                        <h3 className={styles.label} style={{ marginBottom: '16px', fontSize: '16px' }}>Current Daily Targets</h3>
                        <div style={{ display: 'flex', justifyContent: 'space-between', textAlign: 'center' }}>
                            <div>
                                <div style={{ fontWeight: '800', fontSize: '20px', color: '#007AFF' }}>{user.targetCalories}</div>
                                <div style={{ fontSize: '12px', color: '#64748B' }}>Calories</div>
                            </div>
                            <div>
                                <div style={{ fontWeight: '700', fontSize: '18px' }}>{user.targetProtein}g</div>
                                <div style={{ fontSize: '12px', color: '#64748B' }}>Protein</div>
                            </div>
                            <div>
                                <div style={{ fontWeight: '700', fontSize: '18px' }}>{user.targetCarbs}g</div>
                                <div style={{ fontSize: '12px', color: '#64748B' }}>Carbs</div>
                            </div>
                            <div>
                                <div style={{ fontWeight: '700', fontSize: '18px' }}>{user.targetFat}g</div>
                                <div style={{ fontSize: '12px', color: '#64748B' }}>Fat</div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Profile;
