import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { User, Save, Image as ImageIcon, Layout, ArrowLeft } from 'lucide-react';

const ProfilePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [backgroundUrl, setBackgroundUrl] = useState('');
  
  const [avatarFile, setAvatarFile] = useState(null);
  const [backgroundFile, setBackgroundFile] = useState(null);

  // Load existing data
  useEffect(() => {
    if (user) {
      setName(user.user_metadata?.first_name || user.email?.split('@')[0] || '');
      setEmail(user.email || '');
      setAvatarUrl(user.user_metadata?.avatar_url || '');
      setBackgroundUrl(user.user_metadata?.background_url || '/assets/sunset.jpg');
    }
  }, [user]);

  const handleFileUpload = async (file, type) => {
    if (!file) return null;
    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}-${type}-${Math.random()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('user-media')
      .upload(fileName, file, { upsert: true });

    if (uploadError) {
      throw new Error(`Failed to upload ${type}. Ensure 'user-media' Supabase bucket exists and is public.`);
    }

    const { data } = supabase.storage
      .from('user-media')
      .getPublicUrl(fileName);

    return data.publicUrl;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let finalAvatarUrl = avatarUrl;
      let finalBackgroundUrl = backgroundUrl;

      if (avatarFile) {
        finalAvatarUrl = await handleFileUpload(avatarFile, 'avatar');
        setAvatarUrl(finalAvatarUrl);
      }
      if (backgroundFile) {
        finalBackgroundUrl = await handleFileUpload(backgroundFile, 'background');
        setBackgroundUrl(finalBackgroundUrl);
      }

      const { error } = await supabase.auth.updateUser({
        email: email !== user.email ? email : undefined,
        data: {
          first_name: name,
          avatar_url: finalAvatarUrl,
          background_url: finalBackgroundUrl
        }
      });

      if (error) throw error;
      alert("✅ Profile updated successfully! The changes will take effect across your Chat and Dashboard pages immediately.");
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center position-relative pb-5">
      {/* Dynamic Background */}
      <div 
        className="position-fixed top-0 start-0 w-100 h-100" 
        style={{ backgroundImage: `url("${backgroundUrl}")`, backgroundSize: 'cover', backgroundPosition: 'center', zIndex: -2, transition: 'background-image 0.5s ease-in-out' }} 
      />
      <div className="position-fixed top-0 start-0 w-100 h-100" style={{ backgroundColor: 'rgba(0,0,0,0.7)', zIndex: -1 }} />

      <div className="container" style={{ maxWidth: '600px', marginTop: '60px' }}>
        <button onClick={() => navigate(-1)} className="btn btn-link text-white text-decoration-none mb-4 d-flex align-items-center p-0">
          <ArrowLeft size={20} className="me-2" /> Navigate Back
        </button>

        <div className="card border-0 shadow-lg" style={{ background: 'rgba(30, 30, 30, 0.85)', backdropFilter: 'blur(20px)', borderRadius: '1.5rem' }}>
          <div className="card-body p-4 p-md-5">
            <div className="text-center mb-5">
              <div 
                className="rounded-circle d-inline-flex justify-content-center align-items-center shadow text-white mb-3 bg-primary"
                style={{ width: '80px', height: '80px', backgroundImage: avatarUrl ? `url("${avatarUrl}")` : `none`, backgroundSize: 'cover', backgroundPosition: 'center' }}
              >
                {!avatarUrl && <User size={40} />}
              </div>
              <h2 className="fw-bold text-white mb-0">Personalize Identity</h2>
              <p className="text-white-50">Customize your digital avatar and environment.</p>
            </div>

            <form onSubmit={handleSave}>
              <div className="mb-4">
                <label className="form-label text-white-50 small fw-bold d-flex align-items-center"><User size={14} className="me-2"/> DISPLAY NAME</label>
                <input type="text" className="form-control bg-dark text-white border-secondary rounded-3 p-3 shadow-none" value={name} onChange={e => setName(e.target.value)} required />
              </div>

              <div className="mb-4">
                <label className="form-label text-white-50 small fw-bold d-flex align-items-center">📧 EMAIL ADDRESS</label>
                <input type="email" className="form-control bg-dark text-white border-secondary rounded-3 p-3 shadow-none" value={email} onChange={e => setEmail(e.target.value)} required />
                {email !== user?.email && <small className="text-warning mt-1 d-block opacity-75">Security Warning: Changing your email will send a confirmation link to BOTH accounts instantly.</small>}
              </div>

              <div className="mb-4">
                <label className="form-label text-white-50 small fw-bold d-flex align-items-center"><ImageIcon size={14} className="me-2"/> PROFILE AVATAR</label>
                <input 
                  type="file" 
                  accept=".jpg,.jpeg,.png,.webp" 
                  className="form-control bg-dark text-white border-secondary rounded-3 p-2 shadow-none" 
                  onChange={e => setAvatarFile(e.target.files[0])} 
                />
                {avatarFile && <small className="text-success mt-1 d-block opacity-75">Ready to upload new avatar on save.</small>}
              </div>

              <div className="mb-5">
                <label className="form-label text-white-50 small fw-bold d-flex align-items-center"><Layout size={14} className="me-2"/> APP DASHBOARD BACKGROUND</label>
                <input 
                  type="file" 
                  accept=".jpg,.jpeg,.png,.webp" 
                  className="form-control bg-dark text-white border-secondary rounded-3 p-2 shadow-none" 
                  onChange={e => setBackgroundFile(e.target.files[0])} 
                />
                {backgroundFile && <small className="text-success mt-1 d-block opacity-75">Ready to upload new background on save.</small>}
              </div>

              <button type="submit" className="btn btn-warning w-100 rounded-pill p-3 fw-bold d-flex justify-content-center align-items-center" disabled={loading}>
                {loading ? 'Committing Changes...' : <><Save size={18} className="me-2" /> Save Configuration</>}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
