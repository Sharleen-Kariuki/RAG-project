import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

const AdminSettings = () => {
  const { user } = useAuth();
  
  const [profileData, setProfileData] = useState({
    first_name: '',
    last_name: '',
    email: ''
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || ''
      });
    }
  }, [user]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const { data, error } = await supabase.auth.updateUser({
        data: {
          first_name: profileData.first_name,
          last_name: profileData.last_name
        }
      });

      if (error) throw error;
      
      setProfileData({
        ...profileData,
        first_name: data.user.user_metadata.first_name,
        last_name: data.user.user_metadata.last_name
      });

      alert("Profile updated successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to update profile: " + err.message);
    }
  };

  return (
    <div>
      <h4 className="text-white mb-4">Account & System Settings</h4>
      <div className="row">
        <div className="col-md-6 mb-4">
          <div className="card border-0"
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(10px)',
              borderRadius: '1rem'
            }}>
            <div className="card-body p-4">
              <h5 className="text-white mb-3">Admin Profile</h5>
              <form onSubmit={handleProfileUpdate}>
                <div className="mb-3">
                  <label className="form-label text-white small">First Name</label>
                  <input 
                    type="text" 
                    className="form-control bg-dark border-secondary text-white" 
                    value={profileData.first_name} 
                    onChange={(e) => setProfileData({...profileData, first_name: e.target.value})}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label text-white small">Last Name</label>
                  <input 
                    type="text" 
                    className="form-control bg-dark border-secondary text-white" 
                    value={profileData.last_name} 
                    onChange={(e) => setProfileData({...profileData, last_name: e.target.value})}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label text-white small">Email Address</label>
                  <input 
                    type="email" 
                    className="form-control bg-dark border-secondary text-white" 
                    value={profileData.email} 
                    onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                    disabled // usually email is not changeable this easily
                  />
                </div>
                <button type="submit" className="btn btn-primary w-100">Update Profile</button>
              </form>
            </div>
          </div>
        </div>
        <div className="col-md-6 mb-4">
          <div className="card border-0"
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(10px)',
              borderRadius: '1rem'
            }}>
            <div className="card-body p-4">
              <h5 className="text-white mb-3">System Controls</h5>
              <div className="form-check form-switch mb-3">
                <input className="form-check-input" type="checkbox" defaultChecked />
                <label className="form-check-label text-white">Email notifications</label>
              </div>
              <div className="form-check form-switch mb-3">
                <input className="form-check-input" type="checkbox" />
                <label className="form-check-label text-white">Maintenance mode</label>
              </div>
              <p className="text-white-50 small mt-4">
                These settings apply platform-wide. Only master administrators can change system controls.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
