import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Activity, Flame } from 'lucide-react';
import { API_BASE_URL } from '../../config';

const StepTracker = ({ onBurnedUpdate }) => {
    const { user } = useAuth();
    const [steps, setSteps] = useState(0);
    const [points, setPoints] = useState([]); // Buffer for acceleration data
    const lastSyncSteps = useRef(0);
    const lastSyncTime = useRef(Date.now());

    useEffect(() => {
        if (user && user.id) {
            // Fetch fresh data from backend on mount
            fetch(`${API_BASE_URL}/api/users/${user.id}`)
                .then(res => res.json())
                .then(data => {
                    const freshSteps = data.dailySteps || 0;
                    setSteps(freshSteps);
                    lastSyncSteps.current = freshSteps;
                    // Initial update to parent
                    if (onBurnedUpdate) onBurnedUpdate(Math.round(freshSteps * 0.04));
                })
                .catch(err => {
                    console.error("Failed to fetch fresh user data", err);
                    alert("⚠️ Data Load Failed! Is Backend running? Error: " + err.message);
                    // Fallback to context
                    if (user.dailySteps) {
                        setSteps(user.dailySteps);
                        lastSyncSteps.current = user.dailySteps;
                    }
                });
        }

        // Check for permission (iOS 13+)
        if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
            // Permission UI must be implemented, usually triggered by user interaction.
            // For now, we assume simple handling or Android simplicity.
        }

        const handleMotion = (event) => {
            const { x, y, z } = event.accelerationIncludingGravity || { x: 0, y: 0, z: 0 };

            // Calculate magnitude
            const acceleration = Math.sqrt(x * x + y * y + z * z);

            // Simple Peak Detection
            // Gravity is ~9.8. Walking creates peaks > 10.5 or 11 depending on sensitivity.
            const threshold = 11.0;

            // We need a better algorithm for production, but this is a demo.
            // Check if magnitude crosses threshold
            // We use a timestamp to prevent double counting

            // Very simple: If accel > threshold and last step was > 300ms ago
            if (acceleration > threshold) {
                const now = Date.now();
                // This logic effectively debounces steps
                // Note: this relies on 'points' or refs to track last step time
                // Using a simple closure variable for now
            }
        };

        // Better Implementation using a simple high-pass filter concept
        let lastAccel = 0;
        let lastStepTime = 0;

        const handleMotionSmart = (event) => {
            const { x, y, z } = event.accelerationIncludingGravity || { x: 0, y: 0, z: 0 };
            const currentAccel = Math.sqrt(x * x + y * y + z * z);
            const delta = currentAccel - lastAccel;

            // Detect peak
            if (currentAccel > 11.0 && (Date.now() - lastStepTime) > 400) {
                setSteps(prev => {
                    const newSteps = prev + 1;
                    syncWithBackend(newSteps);
                    return newSteps;
                });
                lastStepTime = Date.now();
            }
            lastAccel = currentAccel;
        };

        window.addEventListener('devicemotion', handleMotionSmart);

        return () => {
            window.removeEventListener('devicemotion', handleMotionSmart);
        };
    }, []);

    const syncWithBackend = async (currentSteps) => {
        const burned = Math.round(currentSteps * 0.04);
        if (onBurnedUpdate) onBurnedUpdate(burned);

        // Debounce: Only sync every 10 steps or if 10 seconds passed
        if (currentSteps - lastSyncSteps.current >= 10 || (Date.now() - lastSyncTime.current > 10000 && currentSteps > lastSyncSteps.current)) {
            if (user && user.id) {
                try {
                    const res = await fetch(`${API_BASE_URL}/api/users/${user.id}/steps?steps=${currentSteps}&calories=${burned}`, {
                        method: 'PUT'
                    });
                    if (!res.ok) throw new Error("Status: " + res.status);

                    lastSyncSteps.current = currentSteps;
                    lastSyncTime.current = Date.now();
                } catch (e) {
                    console.error("Sync failed", e);
                    alert("⚠️ Data Save Failed! Check Backend Console. Error: " + e.message);
                }
            }
        }
    };

    // Simulation for Laptop/Desktop
    const simulateStep = () => {
        setSteps(prev => {
            const newSteps = prev + 25; // Increase by 25 to see immediate calorie impact (approx 1 kcal)
            syncWithBackend(newSteps);
            return newSteps;
        });
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            // Press 'Space' or 's' to simulate a step on laptop
            if (e.code === 'Space' || e.key === 's') {
                e.preventDefault(); // Prevent scrolling if space
                simulateStep();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Request permission Helper (iOS)
    const requestPermission = async () => {
        if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
            try {
                const response = await DeviceMotionEvent.requestPermission();
                if (response === 'granted') {
                    alert("Step tracking enabled!");
                } else {
                    alert("Permission denied.");
                }
            } catch (e) {
                console.error(e);
            }
        } else {
            // Laptop feedback
            alert("Motion sensors not found using DeviceMotion API. Use the 'Simulate Step' button or press 'Space' bar!");
        }
    };

    return (
        <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '20px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                    width: '40px', height: '40px', borderRadius: '50%',
                    background: '#E0F2FE', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#0284C7'
                }}>
                    <Activity size={20} />
                </div>
                <div>
                    <h3 style={{ fontSize: '14px', color: '#64748B', marginBottom: '2px' }}>Steps</h3>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#0F172A' }}>{steps.toLocaleString()}</div>
                </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                    width: '40px', height: '40px', borderRadius: '50%',
                    background: '#FFF1F2', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#E11D48'
                }}>
                    <Flame size={20} />
                </div>
                <div>
                    <h3 style={{ fontSize: '14px', color: '#64748B', marginBottom: '2px' }}>Burned</h3>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#0F172A' }}>
                        {Math.round(steps * 0.04)} <span style={{ fontSize: '14px', color: '#94A3B8' }}>kcal</span>
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <button onClick={simulateStep} style={{
                    border: '1px solid #E0F2FE', background: '#F0F9FF', color: '#0284C7',
                    fontSize: '11px', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600'
                }}>
                    +25 Steps (Simulate)
                </button>

                <button onClick={requestPermission} style={{
                    border: 'none', background: 'transparent', color: '#94A3B8',
                    fontSize: '11px', cursor: 'pointer', textDecoration: 'underline'
                }}>
                    Enable Motion
                </button>
            </div>
        </div>
    );
};

export default StepTracker;
