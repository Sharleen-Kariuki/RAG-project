import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, ArrowLeft, KeyRound, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const UpdatePasswordPage = () => {
  const navigate = useNavigate();
  const { updatePassword } = useAuth();
  
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const { error } = await updatePassword(password);
      if (error) {
        setError(error.message);
      } else {
        setSuccess(true);
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/login');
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
                  <h2 className="fw-bold text-white mb-3">Update Password</h2>
                  <p className="text-white-50">
                    Please enter your new password below.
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
                  <div className="alert alert-success small text-center" role="alert">
                    Password updated successfully! Redirecting you to login...
                  </div>
                )}

                {/* Form */}
                {!success && (
                  <form onSubmit={handleSubmit}>
                    {/* Password Field */}
                    <div className="mb-4">
                      <label htmlFor="password" className="form-label fw-medium text-white small">
                        New Password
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
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            setError('');
                          }}
                          className="form-control"
                          placeholder="Enter your new password"
                          style={{...inputStyle, paddingLeft: '2.5rem', paddingRight: '2.5rem', padding: '0.8rem 2.5rem'}}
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
                          Updating Password...
                        </>
                      ) : (
                        'Update Password'
                      )}
                    </button>
                  </form>
                )}

                {/* Return Link */}
                <div className="text-center mt-4">
                  <button
                    onClick={handleBack}
                    className="btn btn-link text-decoration-none fw-medium text-white small d-inline-flex align-items-center justify-content-center p-0 border-0"
                    style={{ background: 'transparent' }}
                  >
                    <ArrowLeft size={16} className="me-2" /> Back to Login
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpdatePasswordPage;
