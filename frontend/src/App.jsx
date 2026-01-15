import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar/Navbar';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import Meals from './pages/Meals';
import Nutrition from './pages/Nutrition';


function App() {
  return (
    <AuthProvider>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/requests" element={<Signup />} /> { /* Placeholder cleanup later */}
          <Route path="/meals" element={<Meals />} />
          <Route path="/nutrition" element={<Nutrition />} />
          <Route path="/signup" element={<Signup />} />
        </Routes>
      </main>

    </AuthProvider >
  );
}

export default App;
