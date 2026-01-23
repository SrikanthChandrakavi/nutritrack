import React from 'react';
import styles from './AboutUs.module.css';

const AboutUs = () => {
    return (
        <div className={styles.page}>
            <section className={styles.hero}>
                <div className={styles.container}>
                    <h1 className={styles.title}>Reimagining Nutrition Tracking</h1>
                    <p className={styles.subtitle}>
                        NutriTrack combines advanced AI technology with nutritional science to help you build healthier habits, effortlessly.
                    </p>
                </div>
            </section>

            <div className={styles.container}>
                <section className={styles.section}>
                    <div className={styles.content}>
                        <h2 className={styles.heading}>Our Mission</h2>
                        <p className={styles.text}>
                            We believe that understanding what you eat shouldn't be a chore. Our mission is to democratize access to personalized nutritional insights, making it easier for everyone to live a healthier, longer life.
                        </p>
                        <p className={styles.text}>
                            By leveraging the power of Artificial Intelligence, we turn complex data into actionable advice, tailored specifically to your unique body and goals.
                        </p>
                    </div>
                    <div className={styles.imagePlaceholder}>
                        Mission Image Placeholder
                    </div>
                </section>

                <section className={styles.sectionAlternate}>
                    <div className={styles.content}>
                        <h2 className={styles.heading}>Why Choose NutriTrack?</h2>
                        <div className={styles.valuesGrid}>
                            <div className={styles.valueCard}>
                                <h3 className={styles.valueTitle}>AI-Powered Precision</h3>
                                <p className={styles.valueDesc}>
                                    Our algorithms learn from your habits to provide increasingly accurate recommendations.
                                </p>
                            </div>
                            <div className={styles.valueCard}>
                                <h3 className={styles.valueTitle}>Seamless Logging</h3>
                                <p className={styles.valueDesc}>
                                    Snap a photo or speak to log your meals. No more tedious manual entry.
                                </p>
                            </div>
                            <div className={styles.valueCard}>
                                <h3 className={styles.valueTitle}>Privacy First</h3>
                                <p className={styles.valueDesc}>
                                    Your health data is sensitive. We encrypt everything and never sell your personal info.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default AboutUs;
