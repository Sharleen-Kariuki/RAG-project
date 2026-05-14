import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const { resetPassword } = useAuth();
  
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const { error } = await resetPassword(email);
      if (error) {
        setError(error.message);
      } else {
        setSuccess(true);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  const inputStyle = {
    background: 'rgba(255, 255, 255, 0.9)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '0.75rem',
    backdropFilter: 'blur(5px)'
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
          <div className="col-lg-6 col-xl-5">
            <div className="card border-0 shadow-lg overflow-hidden" 
                 style={{
                   borderRadius: '1.5rem',
                   background: 'rgba(255, 255, 255, 0.25)',
                   backdropFilter: 'blur(10px)',
                   WebkitBackdropFilter: 'blur(10px)',
                   border: '1px solid rgba(255, 255, 255, 0.3)',
                   boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
                 }}>
              
              <div className="p-5">
                {/* Header */}
                <div className="text-center mb-4">
                  <div className="rounded-circle mx-auto mb-4 d-flex align-items-center justify-content-center"
                       style={{
                         width: '80px',
                         height: '80px',
                         background: 'rgba(255, 255, 255, 0.2)',
                         backdropFilter: 'blur(10px)'
                       }}>
                    <KeyRound size={40} className="text-white" />
                  </div>
                  <h2 className="fw-bold text-white mb-3">Forgot Password</h2>
                  <p className="text-white-50">
                    Enter your email address and we'll send you a link to reset your password.
                  </p>
                </div>

                {/* Status Messages */}
                {error && (
                  <div className="alert alert-danger alert-dismissible fade show small" role="alert">
                    {error}
                    <button type="button" className="btn-close" onClick={() => setError('')}></button>
                  </div>
                )}

                {success && (
                  <div className="alert alert-success small" role="alert">
                    Check your email for the password reset link! You can close this window now.
                  </div>
                )}

                {/* Form */}
                {!success && (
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
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            setError('');
                          }}
                          className="form-control"
                          placeholder="Enter your email"
                          style={{...inputStyle, paddingLeft: '2.5rem', padding: '0.8rem 2.5rem 0.8rem 2.5rem'}}
                        />
                      </div>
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
                          Sending Reset Link...
                        </>
                      ) : (
                        'Send Reset Link'
                      )}
                    </button>
                  </form>
                )}

                {/* Return Link */}
                <div className="text-center mt-4">
                  <Link
                    to="/login"
                    className="text-decoration-none fw-medium text-white small d-flex align-items-center justify-content-center"
                  >
                    <ArrowLeft size={16} className="me-2" /> Back to Login
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
