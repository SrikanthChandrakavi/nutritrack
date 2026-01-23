import React, { useEffect, useState } from 'react';
import styles from './Toast.module.css';

const Toast = ({ message, isVisible, onClose, type = 'success' }) => {

    useEffect(() => {
        if (isVisible) {
            const timer = setTimeout(() => {
                onClose();
            }, 3000); // Auto hide after 3 seconds
            return () => clearTimeout(timer);
        }
    }, [isVisible, onClose]);

    const getIcon = () => {
        if (type === 'error') return '🚫';
        return '😋';
    };

    const getClassName = () => {
        let base = `${styles.toast} ${isVisible ? styles.visible : ''}`;
        if (type === 'error') base += ` ${styles.error}`;
        return base;
    };

    return (
        <div className={getClassName()}>
            <span className={styles.icon}>{getIcon()}</span>
            {message}
        </div>
    );
};

export default Toast;
