import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { LogOut, User, MessageCircle, PenTool, ArrowRight, BookOpen, Globe, ChevronLeft, Send, MessageSquare, Trash2 } from 'lucide-react';

const DashboardPage = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const [view, setView] = useState('dashboard'); // 'dashboard', 'write', 'post'
  const [posts, setPosts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Form states
  const [newTitle, setNewTitle] = useState('');
  const [newTag, setNewTag] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newComment, setNewComment] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  const CATEGORIES = ['All', 'Marriage', 'Intiation', 'Greetings', 'Naming', 'Creation Story'];

  const displayName = user?.user_metadata?.first_name 
    || user?.email?.split('@')[0] 
    || 'Scholar';

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('discussions')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (data) setPosts(data);
    setLoading(false);
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const handleDeleteAccount = async () => {
    const isConfirmed = window.confirm("⚠️ Are you absolutely sure you want to permanently delete your account? This action cannot be undone.");
    if (!isConfirmed) return;
    
    try {
      // Call the secure RPC function in Supabase
      const { error } = await supabase.rpc('delete_user_account');
      if (error) throw error;
      
      // If successful, log them out and redirect
      await signOut();
      navigate('/');
    } catch (err) {
      console.error(err);
      alert("Failed to delete account. Please ensure the Supabase RPC is configured.");
    }
  };

  const submitPost = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const { data, error } = await supabase.from('discussions').insert({
      user_id: user.id,
      author_name: displayName,
      tribe_tag: newTag || 'General',
      title: newTitle,
      content: newContent,
      replies_count: 0
    }).select();

    if (data && data.length > 0) {
      setNewTitle('');
      setNewTag('');
      setNewContent('');
      await fetchPosts();
      openPost(data[0]);
    }
  };

  const openPost = async (post) => {
    setSelectedPost(post);
    setView('post');
    setLoading(true);
    const { data, error } = await supabase
      .from('discussion_comments')
      .select('*')
      .eq('discussion_id', post.id)
      .order('created_at', { ascending: true });
    
    if (data) setComments(data);
    setLoading(false);
  };

  const submitComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedPost) return;

    const { data, error } = await supabase.from('discussion_comments').insert({
      discussion_id: selectedPost.id,
      user_id: user.id,
      author_name: displayName,
      content: newComment
    }).select();

    if (data) {
      setComments([...comments, data[0]]);
      setNewComment('');
      
      // Update replies count in state and DB
      const newCount = (selectedPost.replies_count || 0) + 1;
      setSelectedPost({ ...selectedPost, replies_count: newCount });
      await supabase.from('discussions').update({ replies_count: newCount }).eq('id', selectedPost.id);
      
      // Update the local list
      setPosts(posts.map(p => p.id === selectedPost.id ? { ...p, replies_count: newCount } : p));
    }
  };

  const renderNavbar = () => (
    <nav className="navbar navbar-expand-lg position-relative" style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(255,255,255,0.1)', zIndex: 9999 }}>
      <div className="container px-4">
        <Link className="navbar-brand text-white fw-bold d-flex align-items-center" to="/" onClick={() => setView('dashboard')}>
          <Globe className="me-2" size={24} color="#f97316" />
          Capsule
        </Link>
        <div className="d-flex align-items-center ms-auto gap-3">
          <div 
             className="d-flex align-items-center ms-2 bg-dark rounded-pill pe-3 ps-1 py-1 position-relative" 
             style={{ border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }}
             onClick={() => setShowProfileMenu(!showProfileMenu)}
          >
             <div className="bg-primary text-white rounded-circle d-flex justify-content-center align-items-center me-2" style={{ width: '28px', height: '28px', backgroundImage: user?.user_metadata?.avatar_url ? `url("${user.user_metadata.avatar_url}")` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }}>
                {!user?.user_metadata?.avatar_url && <User size={14} />}
             </div>
             <span className="fw-medium text-white small pe-2">{displayName}</span>

             {/* Native Dropdown entirely independent of Bootstrap JS */}
             {showProfileMenu && (
                <div className="position-absolute top-100 end-0 mt-2 rounded-3 shadow-lg py-2" style={{ background: 'rgba(30, 30, 30, 0.95)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', minWidth: '180px', zIndex: 1050 }}>
                   <Link to="/profile" className="btn btn-link text-white text-decoration-none w-100 text-start px-3 py-2 d-flex align-items-center" style={{ fontSize: '0.9rem' }}>
                     <User size={14} className="me-2 text-warning" /> Profile
                   </Link>
                   <button onClick={handleLogout} className="btn btn-link text-white text-decoration-none w-100 text-start px-3 py-2 d-flex align-items-center" style={{ fontSize: '0.9rem' }}>
                     <LogOut size={14} className="me-2 text-white-50" /> Log Out
                   </button>
                   <div className="border-top border-secondary my-1 opacity-50"></div>
                   <button onClick={handleDeleteAccount} className="btn btn-link text-danger text-decoration-none w-100 text-start px-3 py-2 d-flex align-items-center" style={{ fontSize: '0.9rem' }}>
                     <Trash2 size={14} className="me-2 text-danger" /> Delete Account
                   </button>
                </div>
             )}
          </div>
        </div>
      </div>
    </nav>
  );

  const renderDashboard = () => (
    <>
      {/* Hero Section */}
      <div className="py-5">
        <div className="container py-5 px-4 shadow-lg rounded-4 position-relative overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.2) 0%, rgba(220, 38, 38, 0.4) 100%)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.2)' }}>
          <div className="row align-items-center">
            <div className="col-lg-8" style={{ zIndex: 2 }}>
              <h1 className="display-4 fw-bold mb-3 text-white" style={{ textShadow: '0 2px 5px rgba(0,0,0,0.5)' }}>Jambo, {displayName}! 👋</h1>
              <p className="lead mb-4 text-white opacity-75" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.5)' }}>
                Welcome to your personalized Capsule dashboard. Connect with the roots of Kenyan heritage, join community discussions, or consult our AI about deep historical facts.
              </p>
              <div className="d-flex gap-3">
                <Link to="/chat" className="btn btn-lg rounded-pill px-4 text-white fw-bold shadow-sm" style={{ background: 'linear-gradient(135deg, #f97316 0%, #dc2626 100%)', border: 'none' }}>
                  Start Chatting <ArrowRight size={20} className="ms-2" />
                </Link>
              </div>
            </div>
          </div>
          <div className="position-absolute rounded-circle" style={{ width: '300px', height: '300px', background: 'rgba(255,255,255,0.05)', top: '-50px', right: '-50px', zIndex: 1 }}></div>
        </div>
      </div>

      {/* Discussions & Blogs Section */}
      <div className="container py-4 px-4">
        <div className="row g-4 border-bottom border-light border-opacity-10 pb-5 mb-5">
          <div className="col-md-6">
            <div onClick={() => setView('write')} className="card h-100 shadow-sm rounded-4 overflow-hidden text-decoration-none" style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(15px)', border: '1px solid rgba(255, 255, 255, 0.2)', transition: 'transform 0.2s', cursor: 'pointer' }}>
              <div className="card-body p-5">
                <div className="mb-4 d-inline-block p-3 rounded-circle" style={{ background: 'rgba(220, 38, 38, 0.2)', color: '#fca5a5' }}>
                  <PenTool size={32} />
                </div>
                <h3 className="h4 fw-bold mb-3 text-white">Start a Discussion</h3>
                <p className="text-white opacity-75 mb-4">Share your knowledge, ask a question, or write a cultural blog post for the community.</p>
                <button className="btn btn-outline-light fw-bold rounded-pill px-4" style={{ borderColor: 'rgba(255,255,255,0.4)' }}>Write Post</button>
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div onClick={() => document.getElementById('topics-section')?.scrollIntoView({behavior: 'smooth'})} className="card h-100 shadow-sm rounded-4 overflow-hidden text-decoration-none" style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(15px)', border: '1px solid rgba(255, 255, 255, 0.2)', transition: 'transform 0.2s', cursor: 'pointer' }}>
              <div className="card-body p-5">
                <div className="mb-4 d-inline-block p-3 rounded-circle" style={{ background: 'rgba(249, 115, 22, 0.2)', color: '#fdba74' }}>
                  <BookOpen size={32} />
                </div>
                <h3 className="h4 fw-bold mb-3 text-white">Explore Blogs & Forums</h3>
                <p className="text-white opacity-75 mb-4">Read fascinating stories written by others, leave comments, and join ongoing threads.</p>
                <button className="btn btn-outline-warning fw-bold text-white rounded-pill px-4" style={{ borderColor: 'rgba(249, 115, 22, 0.5)' }}>Browse Topics</button>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Trending Section */}
        <div id="topics-section">
          <div className="d-flex justify-content-between align-items-end mb-4">
            <div>
              <h4 className="fw-bold text-white mb-1" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>Community Discussions</h4>
              <p className="text-white-50 small mb-0">Join conversations across different cultural topics</p>
            </div>
            
            {/* Category Filter */}
            <div className="d-flex gap-2 flex-wrap">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveFilter(cat)}
                  className={`btn btn-sm rounded-pill px-3 transition-all ${activeFilter === cat ? 'btn-warning fw-bold shadow' : 'btn-outline-light border-opacity-25'}`}
                  style={{ fontSize: '0.8rem' }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="list-group list-group-flush rounded-4 shadow-lg border-0" style={{ background: 'transparent' }}>
            {loading && posts.length === 0 ? (
              <div className="text-center p-5 text-white-50">Loading discussions...</div>
            ) : posts.length === 0 ? (
              <div className="text-center p-5 text-white-50 shadow-sm rounded-4" style={{ background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(10px)' }}>
                <MessageSquare size={48} className="mb-3 opacity-50" />
                <h5>No discussions yet!</h5>
                <p>Be the first to start a cultural topic.</p>
                <button className="btn btn-warning rounded-pill mt-2" onClick={() => setView('write')}>Write First Post</button>
              </div>
            ) : (
              posts
                .filter(post => activeFilter === 'All' || (post.tribe_tag || '').toLowerCase() === activeFilter.toLowerCase())
                .map(post => (
                <div key={post.id} onClick={() => openPost(post)} className="list-group-item p-4 mb-2 rounded-4 text-decoration-none" style={{ cursor: 'pointer', background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.15)', transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'} onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}>
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <span className="badge bg-danger rounded-pill mb-2 px-3">{post.tribe_tag || 'General'}</span>
                      <h5 className="mb-1 fw-bold text-white">{post.title}</h5>
                      <small className="text-white opacity-75">Started by {post.author_name} • {post.replies_count || 0} replies</small>
                    </div>
                    <button className="btn btn-outline-light rounded-circle p-2 border-0"><ArrowRight size={20}/></button>
                  </div>
                </div>
              ))
            )}
            
            {activeFilter !== 'All' && posts.filter(post => (post.tribe_tag || '').toLowerCase() === activeFilter.toLowerCase()).length === 0 && !loading && (
              <div className="text-center p-5 text-white-50 shadow-sm rounded-4" style={{ background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(10px)' }}>
                <MessageSquare size={40} className="mb-3 opacity-50" />
                <h6>No discussions in {activeFilter} yet.</h6>
                <button className="btn btn-sm btn-outline-warning rounded-pill mt-2" onClick={() => setView('write')}>Start One</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );

  const renderWritePost = () => (
    <div className="container py-5">
      <button onClick={() => setView('dashboard')} className="btn btn-link text-white text-decoration-none mb-4 d-flex align-items-center p-0">
        <ChevronLeft size={20} className="me-1" /> Back to Dashboard
      </button>
      
      <div className="card shadow-lg border-0 rounded-4" style={{ background: 'rgba(30, 30, 30, 0.8)', backdropFilter: 'blur(15px)' }}>
        <div className="card-header border-bottom border-secondary p-4 bg-transparent">
          <h3 className="text-white fw-bold mb-0 text-white">Start a New Discussion</h3>
        </div>
        <div className="card-body p-4 p-md-5">
          <form onSubmit={submitPost}>
            <div className="row mb-4">
              <div className="col-md-6">
                 <label className="form-label text-white-50 fw-bold small">DISCUSSION TITLE</label>
                 <input type="text" className="form-control bg-dark text-white border-secondary rounded-3 p-3" placeholder="e.g. The forgotten hero of the Mijikenda..." value={newTitle} onChange={e => setNewTitle(e.target.value)} required />
              </div>
              <div className="col-md-6 mt-4 mt-md-0">
                 <label className="form-label text-white-50 fw-bold small">TRIBE / CATEGORY TAG</label>
                 <select 
                    className="form-select bg-dark text-white border-secondary rounded-3 p-3 shadow-none" 
                    value={newTag} 
                    onChange={e => setNewTag(e.target.value)}
                    required
                 >
                    <option value="" disabled>Select a category...</option>
                    {CATEGORIES.filter(c => c !== 'All').map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                 </select>
              </div>
            </div>
            
            <div className="mb-4">
              <label className="form-label text-white-50 fw-bold small">BODY CONTENT</label>
              <textarea className="form-control bg-dark text-white border-secondary rounded-3 p-3" rows="8" placeholder="Share your story, question, or research here..." value={newContent} onChange={e => setNewContent(e.target.value)} required></textarea>
            </div>
            
            <div className="d-flex justify-content-end gap-3 mt-5">
              <button type="button" onClick={() => setView('dashboard')} className="btn btn-outline-light rounded-pill px-4">Cancel</button>
              <button type="submit" className="btn btn-warning text-dark fw-bold rounded-pill px-4 d-flex align-items-center" disabled={!newTitle || !newContent}>
                Publish Post <Send size={16} className="ms-2" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );

  const renderPostView = () => {
    if (!selectedPost) return null;
    return (
      <div className="container py-5">
        <button onClick={() => { setView('dashboard'); setSelectedPost(null); setComments([]); }} className="btn btn-link text-white text-decoration-none mb-4 d-flex align-items-center p-0">
          <ChevronLeft size={20} className="me-1" /> Back to Dashboard
        </button>

        {/* Original Post */}
        <div className="card shadow-lg border-0 rounded-4 mb-4" style={{ background: 'rgba(30, 30, 30, 0.8)', backdropFilter: 'blur(15px)' }}>
          <div className="card-body p-4 p-md-5">
            <span className="badge bg-danger rounded-pill mb-3 px-3 py-2">{selectedPost.tribe_tag || 'General'}</span>
            <h2 className="text-white fw-bold mb-3 d-block">{selectedPost.title}</h2>
            <div className="d-flex align-items-center mb-4 pb-4 border-bottom border-secondary">
              <div className="bg-primary text-white rounded-circle d-flex justify-content-center align-items-center me-3 shadow-sm" style={{ width: '40px', height: '40px' }}>
                <User size={20} />
              </div>
              <div>
                <p className="mb-0 text-white fw-bold">{selectedPost.author_name}</p>
                <small className="text-white-50">{new Date(selectedPost.created_at).toLocaleString()}</small>
              </div>
            </div>
            <div className="text-white opacity-100 fs-5 lh-lg" style={{ whiteSpace: 'pre-wrap' }}>
              {selectedPost.content}
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <h4 className="text-white mb-4 fw-bold">Discussion ({selectedPost.replies_count || comments.length})</h4>
        
        {loading ? (
           <div className="text-center p-4 text-white-50">Loading comments...</div>
        ) : (
          <div className="d-flex flex-column gap-3 mb-5">
            {comments.map(c => (
              <div key={c.id} className="card border-0 rounded-4 shadow-sm" style={{ background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(10px)' }}>
                <div className="card-body p-4">
                  <div className="d-flex align-items-center mb-2">
                    <User size={16} className="text-warning me-2" />
                    <span className="fw-bold text-white me-3">{c.author_name}</span>
                    <small className="text-white-50" style={{ fontSize: '0.8rem' }}>{new Date(c.created_at).toLocaleString()}</small>
                  </div>
                  <p className="text-white opacity-75 mb-0" style={{ whiteSpace: 'pre-wrap' }}>{c.content}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Comment Form */}
        <div className="card border-0 rounded-4 shadow-lg sticky-bottom" style={{ background: 'rgba(20, 20, 20, 0.95)', backdropFilter: 'blur(20px)', borderTop: '1px solid rgba(255,255,255,0.1) !important', bottom: '20px' }}>
          <div className="card-body p-4">
            <form onSubmit={submitComment} className="d-flex gap-3 align-items-top">
              <div className="bg-secondary rounded-circle d-flex justify-content-center align-items-center flex-shrink-0" style={{ width: '40px', height: '40px' }}>
                <User size={20} className="text-white" />
              </div>
              <div className="flex-grow-1">
                <textarea 
                  className="form-control bg-dark text-white border-0 shadow-none mb-2 rounded-3 p-3" 
                  rows="2" 
                  placeholder="Share your thoughts or answer..." 
                  value={newComment} 
                  onChange={e => setNewComment(e.target.value)}
                  style={{ resize: 'none' }}
                  required
                />
                <div className="d-flex justify-content-end">
                  <button type="submit" className="btn btn-warning fw-bold rounded-pill px-4 d-flex align-items-center" disabled={!newComment.trim()}>
                    Reply <Send size={14} className="ms-2" />
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>

      </div>
    );
  };

  return (
    <div className="position-relative min-vh-100 pb-5">
      <div className="position-fixed top-0 start-0 w-100 h-100" style={{ backgroundImage: `url("${user?.user_metadata?.background_url || '/assets/sunset.jpg'}")`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat', backgroundAttachment: 'fixed', zIndex: -2 }} />
      <div className="position-fixed top-0 start-0 w-100 h-100" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: -1 }} />
      
      <div className="position-relative" style={{ zIndex: 10 }}>
        {renderNavbar()}

        {view === 'dashboard' && renderDashboard()}
        {view === 'write' && renderWritePost()}
        {view === 'post' && renderPostView()}
        
      </div>
    </div>
  );
};

export default DashboardPage;
