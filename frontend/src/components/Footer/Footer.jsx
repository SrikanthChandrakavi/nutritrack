import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';
import styles from './Footer.module.css';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className={styles.footer}>
            <div className={styles.container}>
                <div className={styles.brandCol}>
                    <Link to="/" className={styles.logo}>
                        NutriTrack
                    </Link>
                    <p className={styles.tagline}>
                        Empowering your journey to a healthier lifestyle through intelligent nutrition tracking and personalized AI insights.
                    </p>
                    <div className={styles.socials}>
                        <div className={styles.socialIcon}><Twitter size={18} /></div>
                        <div className={styles.socialIcon}><Facebook size={18} /></div>
                        <div className={styles.socialIcon}><Instagram size={18} /></div>
                        <div className={styles.socialIcon}><Linkedin size={18} /></div>
                    </div>
                </div>

                <div className={styles.column}>
                    <h3>Platform</h3>
                    <ul className={styles.links}>
                        <li><Link to="/dashboard">Dashboard</Link></li>
                        <li><Link to="/meals">Meal Log</Link></li>
                        <li><Link to="/nutrition">Nutrition Analysis</Link></li>
                        <li><Link to="/profile">Profile</Link></li>
                    </ul>
                </div>

                <div className={styles.column}>
                    <h3>Company</h3>
                    <ul className={styles.links}>
                        <li><Link to="/about">About Us</Link></li>
                        <li><Link to="/careers">Careers</Link></li>
                        <li><Link to="/blog">Blog</Link></li>
                        <li><Link to="/contact">Contact</Link></li>
                    </ul>
                </div>

                <div className={styles.column}>
                    <h3>Legal</h3>
                    <ul className={styles.links}>
                        <li><Link to="/privacy">Privacy Policy</Link></li>
                        <li><Link to="/terms">Terms of Service</Link></li>
                        <li><Link to="/cookie-policy">Cookie Policy</Link></li>
                        <li><Link to="/security">Security</Link></li>
                    </ul>
                </div>
            </div>

            <div className={styles.bottom}>
                <p>&copy; {currentYear} NutriTrack. All rights reserved.</p>
            </div>
        </footer>
    );
};

export default Footer;
