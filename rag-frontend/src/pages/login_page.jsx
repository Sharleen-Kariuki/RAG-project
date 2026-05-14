/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { signIn, signInWithGoogle, signInWithGithub } = useAuth();
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const { data, error } = await signIn(formData.email, formData.password);
      
      if (error) {
        setError(error.message);
      } else {
        // Dynamic redirection based on user role from database
        if (data?.user?.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const { error } = await signInWithGoogle();
      if (error) {
        setError(error.message);
      }
    } catch (err) {
      setError('Failed to sign in with Google');
    }
  };

  const handleGithubSignIn = async () => {
    try {
      const { error } = await signInWithGithub();
      if (error) {
        setError(error.message);
      }
    } catch (err) {
      setError('Failed to sign in with GitHub');
    }
  };

  const handleBack = () => {
    navigate('/');
  };

  const inputStyle = {
    background: 'rgba(255, 255, 255, 0.9)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '0.75rem',
    backdropFilter: 'blur(5px)',
    fontSize: '1.1rem' // Added larger font size
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center py-5" 
         style={{background: 'linear-gradient(135deg, #f97316 0%, #dc2626 100%)'}}>
      
      {/* Back Button */}
      <button
        onClick={handleBack}
        className="btn position-fixed top-0 start-0 m-4 text-white"
        style={{
          background: 'rgba(255, 255, 255, 0.2)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          borderRadius: '50%',
          width: '50px',
          height: '50px',
          backdropFilter: 'blur(10px)',
          zIndex: 1000
        }}
      >
        <ArrowLeft size={20} />
      </button>

      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-11 col-xl-10">
            <div className="card border-0 shadow-lg overflow-hidden" 
                 style={{
                   borderRadius: '1.5rem',
                   background: 'rgba(255, 255, 255, 0.25)',
                   backdropFilter: 'blur(10px)',
                   WebkitBackdropFilter: 'blur(10px)',
                   border: '1px solid rgba(255, 255, 255, 0.3)',
                   boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
                   minHeight: '600px'
                 }}>
              <div className="row g-0 h-100">
                {/* Image Side */}
                <div className="col-lg-7 d-none d-lg-block">
                  <div className="h-100 position-relative py-5 px-4"
                       style={{
                         background: 'linear-gradient(45deg, rgba(249, 115, 22, 0.8), rgba(220, 38, 38, 0.8))',
                         minHeight: '600px'
                       }}>
                    <div className="position-absolute top-50 start-50 translate-middle text-center text-white p-4 w-100">
                      <div className="mb-4">
                        <div className="rounded-circle mx-auto mb-4 d-flex align-items-center justify-content-center"
                             style={{
                               width: '120px',
                               height: '120px',
                               background: 'rgba(255, 255, 255, 0.2)',
                               backdropFilter: 'blur(10px)'
                             }}>
                          <User size={56} className="text-white" />
                        </div>
                      </div>
                      <h2 className="fw-bold mb-4">Welcome Back!</h2>
                      <p className="mb-5 opacity-75 fs-5">
                        Sign in to access your account and continue your journey with us. We're excited to have you back!
                      </p>
                      <div className="d-flex justify-content-center gap-5">
                        <div className="text-center">
                          <div className="fw-bold fs-3">Secure</div>
                          <div className="opacity-75">Login</div>
                        </div>
                        <div className="text-center">
                          <div className="fw-bold fs-3">Fast</div>
                          <div className="opacity-75">Access</div>
                        </div>
                        <div className="text-center">
                          <div className="fw-bold fs-3">Safe</div>
                          <div className="opacity-75">Data</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Form Side */}
                <div className="col-lg-5">
                  <div className="p-5 h-100 d-flex flex-column justify-content-center">
                    {/* Header */}
                    <div className="text-center mb-4">
                      <h2 className="fw-bold text-white mb-3">Welcome Back</h2>
                      <p className="text-white-50">Sign in to your account</p>
                    </div>

                    {/* Error Message */}
                    {error && (
                      <div className="alert alert-danger alert-dismissible fade show" role="alert">
                        {error}
                        <button type="button" className="btn-close" onClick={() => setError('')}></button>
                      </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                      {/* Email Field */}
                      <div className="mb-4">
                        <label htmlFor="email" className="form-label fw-medium text-white small">
                          Email Address
                        </label>
                        <div className="position-relative">
                          <Mail 
                            className="position-absolute text-muted" 
                            size={18}
                            style={{
                              top: '50%',
                              left: '12px',
                              transform: 'translateY(-50%)',
                              zIndex: 10
                            }}
                          />
                          <input
                            id="email"
                            name="email"
                            type="email"
                            required
                            value={formData.email}
                            onChange={handleInputChange}
                            className="form-control"
                            placeholder="Enter your email"
                            style={{...inputStyle, paddingLeft: '2.8rem', padding: '0.9rem 2.8rem'}}
                          />
                        </div>
                      </div>

                      {/* Password Field */}
                      <div className="mb-4">
                        <label htmlFor="password" className="form-label fw-medium text-white small">
                          Password
                        </label>
                        <div className="position-relative">
                          <Lock 
                            className="position-absolute text-muted" 
                            size={18}
                            style={{
                              top: '50%',
                              left: '12px',
                              transform: 'translateY(-50%)',
                              zIndex: 10
                            }}
                          />
                          <input
                            id="password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            required
                            value={formData.password}
                            onChange={handleInputChange}
                            className="form-control"
                            placeholder="Enter your password"
                            style={{...inputStyle, paddingLeft: '2.8rem', paddingRight: '2.8rem', padding: '0.9rem 2.8rem'}}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="btn btn-link position-absolute p-0 border-0 text-muted"
                            style={{
                              background: 'none',
                              top: '50%',
                              right: '12px',
                              transform: 'translateY(-50%)',
                              zIndex: 10
                            }}
                          >
                            {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                          </button>
                        </div>
                      </div>

                      {/* Forgot Password */}
                      <div className="d-flex justify-content-end align-items-center mb-4">
                        <Link
                          to="/forgot-password"
                          className="text-decoration-none fw-medium text-white small"
                        >
                          Forgot password
                        </Link>
                      </div>

                      {/* Submit Button */}
                      <button
                        type="submit"
                        disabled={isLoading}
                        className="btn w-100 mb-4 text-white fw-bold"
                        style={{
                          background: 'linear-gradient(135deg, #f97316 0%, #dc2626 100%)',
                          border: 'none',
                          borderRadius: '0.75rem',
                          padding: '0.8rem',
                          boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)'
                        }}
                      >
                        {isLoading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                            Signing in...
                          </>
                        ) : (
                          'Sign In'
                        )}
                      </button>


                    </form>

                    {/* Sign Up Link */}
                    <div className="text-center">
                      <p className="mb-0 text-white-50 small">
                        Don't have an account?{' '}
                        <Link
                          to="/signup"
                          className="text-decoration-none fw-medium text-white"
                        >
                          Sign up here
                        </Link>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;