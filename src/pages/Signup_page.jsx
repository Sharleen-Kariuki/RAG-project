/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const SignupPage = () => {
  const navigate = useNavigate();
  const { signUp, signInWithGoogle, signInWithGithub } = useAuth();
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    if (!acceptTerms) {
      setError('Please accept the terms and conditions');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const { data, error } = await signUp(
        formData.email, 
        formData.password,
        {
          first_name: formData.firstName,
          last_name: formData.lastName,
          full_name: `${formData.firstName} ${formData.lastName}`
        }
      );

      if (error) {
        setError(error.message);
      } else {
        if (formData.email === 'sharleentester@gmail.com') {
          // If the hardcoded admin signs up, route directly to the admin dashboard
          navigate('/admin');
        } else {
          setSuccess('Account created successfully! Please check your email for verification.');
          // Optionally redirect after successful signup
          setTimeout(() => {
            navigate('/login');
          }, 3000);
        }
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    try {
      const { error } = await signInWithGoogle();
      if (error) {
        setError(error.message);
      }
    } catch (err) {
      setError('Failed to sign up with Google');
    }
  };

  const handleGithubSignup = async () => {
    try {
      const { error } = await signInWithGithub();
      if (error) {
        setError(error.message);
      }
    } catch (err) {
      setError('Failed to sign up with GitHub');
    }
  };

  const inputStyle = {
    background: 'rgba(255, 255, 255, 0.9)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '0.75rem',
    backdropFilter: 'blur(5px)'
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center py-4" 
         style={{background: 'linear-gradient(135deg, #f97316 0%, #dc2626 100%)'}}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-10 col-xl-8">
            <div className="card border-0 shadow-lg overflow-hidden" 
                 style={{
                   borderRadius: '1.5rem',
                   background: 'rgba(255, 255, 255, 0.25)',
                   backdropFilter: 'blur(10px)',
                   WebkitBackdropFilter: 'blur(10px)',
                   border: '1px solid rgba(255, 255, 255, 0.3)',
                   boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
                 }}>
              <div className="row g-0">
                {/* Image Side */}
                <div className="col-lg-6 d-none d-lg-block">
                  <div className="h-100 position-relative"
                       style={{
                         background: 'linear-gradient(45deg, rgba(249, 115, 22, 0.8), rgba(220, 38, 38, 0.8))',
                         minHeight: '600px'
                       }}>
                    <div className="position-absolute top-50 start-50 translate-middle text-center text-white p-4">
                      <div className="mb-4">
                        <div className="rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center"
                             style={{
                               width: '100px',
                               height: '100px',
                               background: 'rgba(255, 255, 255, 0.2)',
                               backdropFilter: 'blur(10px)'
                             }}>
                          <User size={48} className="text-white" />
                        </div>
                      </div>
                      <h3 className="fw-bold mb-3">Join Our Community</h3>
                      <p className="mb-4 opacity-75">
                        Connect with thousands of users and unlock amazing features that will transform your experience.
                      </p>
                      <div className="d-flex justify-content-center gap-3">
                        <div className="text-center">
                          <div className="fw-bold fs-4">10K+</div>
                          <div className="small opacity-75">Active Users</div>
                        </div>
                        <div className="text-center">
                          <div className="fw-bold fs-4">50+</div>
                          <div className="small opacity-75">Features</div>
                        </div>
                        <div className="text-center">
                          <div className="fw-bold fs-4">24/7</div>
                          <div className="small opacity-75">Support</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Form Side */}
                <div className="col-lg-6">
                  <div className="p-5">
                    {/* Header */}
                    <div className="text-center mb-4">
                      <h2 className="fw-bold text-white mb-2">Create Account</h2>
                      <p className="text-white-50">Fill in your details to get started</p>
                    </div>

                    {/* Error/Success Messages */}
                    {error && (
                      <div className="alert alert-danger alert-dismissible fade show" role="alert">
                        {error}
                        <button type="button" className="btn-close" onClick={() => setError('')}></button>
                      </div>
                    )}
                    {success && (
                      <div className="alert alert-success alert-dismissible fade show" role="alert">
                        {success}
                        <button type="button" className="btn-close" onClick={() => setSuccess('')}></button>
                      </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                      {/* Name Fields */}
                      <div className="row mb-3">
                        <div className="col-6">
                          <label htmlFor="firstName" className="form-label fw-medium text-white small">
                            First Name
                          </label>
                          <div className="position-relative">
                            <User 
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
                              id="firstName"
                              name="firstName"
                              type="text"
                              required
                              value={formData.firstName}
                              onChange={handleInputChange}
                              className="form-control"
                              placeholder="First name"
                              style={{...inputStyle, paddingLeft: '2.5rem', padding: '0.6rem 2.5rem 0.6rem 2.5rem'}}
                            />
                          </div>
                        </div>
                        <div className="col-6">
                          <label htmlFor="lastName" className="form-label fw-medium text-white small">
                            Last Name
                          </label>
                          <div className="position-relative">
                            <User 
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
                              id="lastName"
                              name="lastName"
                              type="text"
                              required
                              value={formData.lastName}
                              onChange={handleInputChange}
                              className="form-control"
                              placeholder="Last name"
                              style={{...inputStyle, paddingLeft: '2.5rem', padding: '0.6rem 2.5rem 0.6rem 2.5rem'}}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Email Field */}
                      <div className="mb-3">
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
                            style={{...inputStyle, paddingLeft: '2.5rem', padding: '0.6rem 2.5rem 0.6rem 2.5rem'}}
                          />
                        </div>
                      </div>

                      {/* Password Field */}
                      <div className="mb-3">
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
                            placeholder="Create password"
                            style={{...inputStyle, paddingLeft: '2.5rem', paddingRight: '2.5rem', padding: '0.6rem 2.5rem'}}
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
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </div>
                      </div>

                      {/* Confirm Password Field */}
                      <div className="mb-3">
                        <label htmlFor="confirmPassword" className="form-label fw-medium text-white small">
                          Confirm Password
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
                            id="confirmPassword"
                            name="confirmPassword"
                            type={showConfirmPassword ? 'text' : 'password'}
                            required
                            value={formData.confirmPassword}
                            onChange={handleInputChange}
                            className="form-control"
                            placeholder="Confirm password"
                            style={{...inputStyle, paddingLeft: '2.5rem', paddingRight: '2.5rem', padding: '0.6rem 2.5rem'}}
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="btn btn-link position-absolute p-0 border-0 text-muted"
                            style={{
                              background: 'none',
                              top: '50%',
                              right: '12px',
                              transform: 'translateY(-50%)',
                              zIndex: 10
                            }}
                          >
                            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </div>
                      </div>

                      {/* Terms and Conditions */}
                      <div className="form-check mb-3">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="acceptTerms"
                          checked={acceptTerms}
                          onChange={(e) => setAcceptTerms(e.target.checked)}
                          required
                          style={{
                            background: 'rgba(255, 255, 255, 0.9)',
                            border: '1px solid rgba(255, 255, 255, 0.3)'
                          }}
                        />
                        <label className="form-check-label text-white small" htmlFor="acceptTerms">
                          I agree to the{' '}
                          <Link to="/terms" className="text-decoration-none text-white fw-bold">
                            Terms
                          </Link>{' '}
                          and{' '}
                          <Link to="/privacy" className="text-decoration-none text-white fw-bold">
                            Privacy Policy
                          </Link>
                        </label>
                      </div>

                      {/* Submit Button */}
                      <button
                        type="submit"
                        disabled={isLoading}
                        className="btn w-100 mb-3 text-white fw-bold"
                        style={{
                          background: 'linear-gradient(135deg, #f97316 0%, #dc2626 100%)',
                          border: 'none',
                          borderRadius: '0.75rem',
                          padding: '0.7rem',
                          boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)'
                        }}
                      >
                        {isLoading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                            Creating account...
                          </>
                        ) : (
                          'Create Account'
                        )}
                      </button>

                      {/* Divider */}
                      <div className="position-relative mb-3">
                        <hr style={{borderColor: 'rgba(255, 255, 255, 0.3)'}} />
                        <span className="position-absolute top-50 start-50 translate-middle px-3 text-white-50 small"
                              style={{
                                background: 'rgba(255, 255, 255, 0.25)',
                                borderRadius: '1rem',
                                backdropFilter: 'blur(5px)'
                              }}>
                          Or sign up with
                        </span>
                      </div>

                      {/* Social Login */}
                      <div className="row g-2 mb-3">
                        <div className="col-6">
                          <button
                            type="button"
                            onClick={handleGoogleSignup}
                            className="btn w-100 text-white fw-medium small"
                            style={{
                              background: 'rgba(255, 255, 255, 0.2)',
                              border: '1px solid rgba(255, 255, 255, 0.3)',
                              borderRadius: '0.5rem',
                              backdropFilter: 'blur(5px)',
                              padding: '0.5rem'
                            }}
                          >
                            Google
                          </button>
                        </div>
                        <div className="col-6">
                          <button
                            type="button"
                            onClick={handleGithubSignup}
                            className="btn w-100 text-white fw-medium small"
                            style={{
                              background: 'rgba(255, 255, 255, 0.2)',
                              border: '1px solid rgba(255, 255, 255, 0.3)',
                              borderRadius: '0.5rem',
                              backdropFilter: 'blur(5px)',
                              padding: '0.5rem'
                            }}
                          >
                            GitHub
                          </button>
                        </div>
                      </div>
                    </form>

                    {/* Sign In Link */}
                    <div className="text-center">
                      <p className="mb-0 text-white-50 small">
                        Already have an account?{' '}
                        <Link
                          to="/login"
                          className="text-decoration-none fw-medium text-white"
                        >
                          Sign in here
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

export default SignupPage;