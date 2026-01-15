import React, { useEffect, useState } from 'react';
import styles from './Toast.module.css';

const Toast = ({ message, isVisible, onClose }) => {

    useEffect(() => {
        if (isVisible) {
            const timer = setTimeout(() => {
                onClose();
            }, 3000); // Auto hide after 3 seconds
            return () => clearTimeout(timer);
        }
    }, [isVisible, onClose]);

    return (
        <div className={`${styles.toast} ${isVisible ? styles.visible : ''}`}>
            <span className={styles.icon}>😋</span>
            {message}
        </div>
    );
};

export default Toast;
