import React from 'react';

const Blog = () => {
    return (
        <div style={{ padding: '80px 24px', maxWidth: '800px', margin: '0 auto', minHeight: '60vh' }}>
            <h1 style={{ fontSize: '36px', fontWeight: '800', marginBottom: '24px', color: '#111827' }}>NutriTrack Blog</h1>
            <p style={{ fontSize: '18px', color: '#4b5563', lineHeight: '1.6' }}>
                Insights, tips, and stories about nutrition, health, and AI.
            </p>
            <div style={{ marginTop: '40px', padding: '24px', backgroundColor: '#f9fafb', borderRadius: '12px' }}>
                <p>Coming soon! Our writers are cooking up some great content.</p>
            </div>
        </div>
    );
};

export default Blog;
