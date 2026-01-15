import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Navbar.module.css';

const Navbar = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const isActive = (path) => location.pathname === path;

    return (
        <nav className={styles.navbar}>
            <div className={`container ${styles.container}`}>
                <Link to="/" className={styles.logo}>NutriTrack</Link>

                <div className={styles.navLinks}>
                    <Link to="/dashboard" className={`${styles.link} ${isActive('/dashboard') ? styles.active : ''}`}>Dashboard</Link>
                    <Link to="/meals" className={styles.link}>Meals</Link>
                    <Link to="/nutrition" className={styles.link}>Nutrition</Link>
                    <Link to="/profile" className={styles.link}>Profile</Link>
                </div>

                <div className={styles.userSection}>
                    {user ? (
                        <div className={styles.avatar} title={`Logged in as ${user.username}`} onClick={logout} style={{ cursor: 'pointer', overflow: 'hidden', padding: 0 }}>
                            {user.profilePicture ? (
                                <img src={user.profilePicture} alt={user.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                                user.username.charAt(0).toUpperCase()
                            )}
                        </div>
                    ) : (
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <Link to="/login" className={styles.link}>Login</Link>
                            <Link to="/signup" className="btn btn-primary" style={{ padding: '8px 24px', fontSize: '14px' }}>Sign Up</Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
