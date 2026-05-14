import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home_page';
import Chat from './pages/Chat_page';
import LoginPage from './pages/login_page';
import SignupPage from './pages/Signup_page';
import AdminPage from './pages/admin_page';
import DashboardPage from './pages/Dashboard_page';
import ProfilePage from './pages/Profile_page';
import ForgotPasswordPage from './pages/Forgot_password_page';
import UpdatePasswordPage from './pages/Update_password_page';
import TermsPage from './pages/Terms_page';
import OnboardingPage from './pages/Onboarding_page';
import { AuthProvider, useAuth } from './context/AuthContext'; 

// Master security middleware component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  // Show a master loading state while auth establishes before attempting to render secure pages
  if (loading) {
    return (
      <div className="vh-100 d-flex justify-content-center align-items-center bg-dark text-white" style={{ background: '#111827' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Securing connection...</span>
        </div>
      </div>
    );
  }
  
  // Directly intercept any unauthorized entry gracefully redirecting them
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

// Admin security middleware component
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  // Show a master loading state while auth establishes before attempting to render secure pages
  if (loading) {
    return (
      <div className="vh-100 d-flex justify-content-center align-items-center bg-dark text-white" style={{ background: '#111827' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Securing connection...</span>
        </div>
      </div>
    );
  }
  
  // Directly intercept any unauthorized entry gracefully redirecting them
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Ensure only the hardcoded admin email can access
  if (user.email !== 'sharleentester@gmail.com') {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
        <Routes>
          {/* Public Endpoints */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/update-password" element={<UpdatePasswordPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          
          {/* Fully Authorized Secure Endpoints */}
          <Route path="/chat" element={<Chat />} />
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/admin" element={<AdminRoute><AdminPage /></AdminRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;