import React from 'react';

const Contact = () => {
    return (
        <div style={{ padding: '80px 24px', maxWidth: '800px', margin: '0 auto', minHeight: '60vh' }}>
            <h1 style={{ fontSize: '36px', fontWeight: '800', marginBottom: '24px', color: '#111827' }}>Contact Us</h1>
            <p style={{ fontSize: '18px', color: '#4b5563', lineHeight: '1.6' }}>
                Have questions or feedback? We'd love to hear from you.
            </p>
            <div style={{ marginTop: '32px' }}>
                <p style={{ marginBottom: '16px' }}><strong>Email:</strong> support@nutritrack.com</p>
                <p style={{ marginBottom: '16px' }}><strong>Address:</strong> 123 Health Way, Wellness City, WC 12345</p>
            </div>
        </div>
    );
};

export default Contact;
