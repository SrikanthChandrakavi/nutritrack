import React from 'react';

const Careers = () => {
    return (
        <div style={{ padding: '80px 24px', maxWidth: '800px', margin: '0 auto', minHeight: '60vh' }}>
            <h1 style={{ fontSize: '36px', fontWeight: '800', marginBottom: '24px', color: '#111827' }}>Careers at NutriTrack</h1>
            <p style={{ fontSize: '18px', color: '#4b5563', lineHeight: '1.6' }}>
                Join us in our mission to revolutionize nutrition tracking. We are always looking for passionate individuals to join our team.
            </p>
            <div style={{ marginTop: '40px', padding: '24px', backgroundColor: '#f9fafb', borderRadius: '12px' }}>
                <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '12px' }}>Open Positions</h3>
                <p>There are currently no open positions. Please check back later!</p>
            </div>
        </div>
    );
};

export default Careers;
