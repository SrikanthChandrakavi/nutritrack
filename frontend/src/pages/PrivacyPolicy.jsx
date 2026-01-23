import React from 'react';

const PrivacyPolicy = () => {
    return (
        <div style={{ padding: '80px 24px', maxWidth: '800px', margin: '0 auto', minHeight: '60vh' }}>
            <h1 style={{ fontSize: '36px', fontWeight: '800', marginBottom: '24px', color: '#111827' }}>Privacy Policy</h1>
            <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '40px' }}>Last Updated: January 1, 2026</p>

            <section style={{ marginBottom: '32px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '16px', color: '#1f2937' }}>1. Introduction</h2>
                <p style={{ lineHeight: '1.6', color: '#4b5563' }}>
                    At NutriTrack, we take your privacy seriously. This policy explains how we collect, use, and protect your personal information.
                </p>
            </section>
            <section style={{ marginBottom: '32px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '16px', color: '#1f2937' }}>2. Data Collection</h2>
                <p style={{ lineHeight: '1.6', color: '#4b5563' }}>
                    We collect data you provide to us directly, such as your profile information and meal logs, to improve our AI recommendations.
                </p>
            </section>
        </div>
    );
};

export default PrivacyPolicy;
