import React from 'react';

const TermsOfService = () => {
    return (
        <div style={{ padding: '80px 24px', maxWidth: '800px', margin: '0 auto', minHeight: '60vh' }}>
            <h1 style={{ fontSize: '36px', fontWeight: '800', marginBottom: '24px', color: '#111827' }}>Terms of Service</h1>
            <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '40px' }}>Last Updated: January 1, 2026</p>

            <section style={{ marginBottom: '32px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '16px', color: '#1f2937' }}>1. Acceptance of Terms</h2>
                <p style={{ lineHeight: '1.6', color: '#4b5563' }}>
                    By accessing and using NutriTrack, you accept and agree to be bound by the terms and provision of this agreement.
                </p>
            </section>
        </div>
    );
};

export default TermsOfService;
