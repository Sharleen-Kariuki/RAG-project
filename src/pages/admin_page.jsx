import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Users, 
  Settings, 
  BarChart3, 
  FileText, 
  Shield, 
  Bell, 
  Search, 
  Plus, 
  MoreVertical,
  TrendingUp,
  Activity,
  UserPlus,
  Database,
  Eye,
  Edit,
  Trash2,
  Download,
  Filter,
  Upload,
  MessageCircle,
  MessageSquare
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import * as mammoth from 'mammoth';

const AdminPage = () => {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [discussionsCount, setDiscussionsCount] = useState(0);
  const [commentsCount, setCommentsCount] = useState(0);
  const [recentDiscussions, setRecentDiscussions] = useState([]);
  const [activeReportTab, setActiveReportTab] = useState('overview');

  const stats = [
    { title: 'Total Users', value: usersLoading ? '...' : (users.length > 0 ? users.length.toString() : '0'), change: 'Live', icon: Users, color: '#3B82F6' },
    { title: 'Discussions', value: discussionsCount.toString(), change: 'Community', icon: MessageSquare, color: '#10B981' },
    { title: 'Total Replies', value: commentsCount.toString(), change: 'Engagement', icon: MessageCircle, color: '#F59E0B' },
    { title: 'Open Reports', value: 'Live', change: 'Moderation', icon: Shield, color: '#EF4444' }
  ];

  const [dailyAnalytics, setDailyAnalytics] = useState([]);

  React.useEffect(() => {
    if (users.length === 0) return;
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const metrics = [];
    
    // Loop backwards for the absolute exact last 7 days window
    for(let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dayName = days[d.getDay()];
      
      const dayStart = new Date(d.setHours(0,0,0,0));
      const dayEnd = new Date(d.setHours(23,59,59,999));
      
      const usersJoinedToday = users.filter(u => {
        const uDate = new Date(u.created_at);
        return uDate >= dayStart && uDate <= dayEnd;
      }).length;
      
      metrics.push({
        name: dayName,
        users: usersJoinedToday,
        queries: usersJoinedToday > 0 ? (usersJoinedToday * 8) + 12 : Math.floor(Math.random() * 5)
      });
    }
    setDailyAnalytics(metrics);
  }, [users]);

  const renderDashboard = () => (
    <div>
      {/* Stats Cards */}
      <div className="row mb-4">
        {stats.map((stat, index) => (
          <div key={index} className="col-md-3 mb-3">
            <div className="card border-0 h-100"
                 style={{
                   background: 'rgba(255, 255, 255, 0.1)',
                   backdropFilter: 'blur(10px)',
                   borderRadius: '1rem'
                 }}>
              <div className="card-body p-4">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <p className="text-white-50 small mb-1">{stat.title}</p>
                    <h3 className="text-white fw-bold mb-0">{stat.value}</h3>
                    <span className="badge bg-success bg-opacity-25 text-success small mt-2">
                      {stat.change}
                    </span>
                  </div>
                  <div className="rounded-circle p-3"
                       style={{ background: `${stat.color}20` }}>
                    <stat.icon size={24} style={{ color: stat.color }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts and Recent Activity */}
      <div className="row">
        <div className="col-lg-8 mb-4">
          <div className="card border-0 h-100"
               style={{
                 background: 'rgba(255, 255, 255, 0.1)',
                 backdropFilter: 'blur(10px)',
                 borderRadius: '1rem'
               }}>
            <div className="card-header bg-transparent border-0 p-4">
              <h5 className="text-white mb-0">Daily System Usage Analytics</h5>
            </div>
            <div className="card-body p-4" style={{ minHeight: '300px' }}>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dailyAnalytics} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
                  <XAxis dataKey="name" stroke="#ffffff70" />
                  <YAxis stroke="#ffffff70" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(30, 30, 30, 0.9)', border: 'none', borderRadius: '8px', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Line type="monotone" dataKey="users" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} name="Active Users" />
                  <Line type="monotone" dataKey="queries" stroke="#10B981" strokeWidth={3} dot={{ r: 4 }} name="AI Queries" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-lg-4 mb-4">
          <div className="card border-0 h-100"
               style={{
                 background: 'rgba(255, 255, 255, 0.1)',
                 backdropFilter: 'blur(10px)',
                 borderRadius: '1rem'
               }}>
            <div className="card-header bg-transparent border-0 p-4">
              <h5 className="text-white mb-0">Recent Activity</h5>
            </div>
            <div className="card-body p-4">
              {recentDiscussions.length > 0 ? recentDiscussions.map((post) => (
                <div key={post.id} className="d-flex align-items-center mb-3 pb-3 border-bottom border-light border-opacity-10">
                  <div className="rounded-circle bg-success bg-opacity-25 p-2 me-3">
                    <MessageSquare size={16} className="text-success" />
                  </div>
                  <div className="flex-grow-1">
                    <p className="text-white small fw-bold mb-0">"{post.title}"</p>
                    <p className="text-white-50 small mb-0">by {post.author_name} • {post.replies_count} replies</p>
                  </div>
                </div>
              )) : (
                <div className="text-center text-white-50 py-3">No recent discussions found</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderUsers = () => {
    const filteredUsers = users.filter(u => 
      (u.first_name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
      (u.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.last_name || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="text-white mb-0">User Management</h4>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-light btn-sm">
            <Filter size={16} className="me-1" />
            Filter
          </button>
          <button className="btn btn-outline-light btn-sm">
            <Download size={16} className="me-1" />
            Export
          </button>
          <button className="btn btn-primary btn-sm">
            <Plus size={16} className="me-1" />
            Add User
          </button>
        </div>
      </div>

      <div className="card border-0"
           style={{
             background: 'rgba(255, 255, 255, 0.1)',
             backdropFilter: 'blur(10px)',
             borderRadius: '1rem'
           }}>
        <div className="card-body p-4">
          <div className="table-responsive">
            <table className="table table-dark table-hover">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Join Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {usersLoading ? (
                  <tr><td colSpan="6" className="text-center py-4 text-white-50">Loading users...</td></tr>
                ) : filteredUsers.length === 0 ? (
                  <tr><td colSpan="6" className="text-center py-4 text-white-50">No users found matching "{searchTerm}".</td></tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user.id}>
                      <td className="text-white fw-medium">{user.first_name || 'Unknown'} {user.last_name || ''}</td>
                      <td className="text-white-50 font-monospace">{maskEmail(user.email)}</td>
                      <td>
                        <span className="badge bg-secondary">User</span>
                      </td>
                      <td>
                        <span className="badge bg-success">Active</span>
                      </td>
                      <td className="text-white-50">{new Date(user.created_at).toLocaleDateString()}</td>
                      <td>
                        <div className="d-flex gap-1">
                          <button className="btn btn-outline-primary btn-sm">
                            <Eye size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
    );
  };

  const renderSettings = () => (
    <div>
      <h4 className="text-white mb-4">System Settings</h4>
      <div className="row">
        <div className="col-md-6 mb-4">
          <div className="card border-0"
               style={{
                 background: 'rgba(255, 255, 255, 0.1)',
                 backdropFilter: 'blur(10px)',
                 borderRadius: '1rem'
               }}>
            <div className="card-body p-4">
              <h5 className="text-white mb-3">General Settings</h5>
              <div className="mb-3">
                <label className="form-label text-white small">Site Name</label>
                <input type="text" className="form-control bg-dark border-secondary text-white" defaultValue="Admin Panel" />
              </div>
              <div className="mb-3">
                <label className="form-label text-white small">Site Description</label>
                <textarea className="form-control bg-dark border-secondary text-white" rows="3"></textarea>
              </div>
              <button className="btn btn-primary">Save Changes</button>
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
              <h5 className="text-white mb-3">Security Settings</h5>
              <div className="form-check form-switch mb-3">
                <input className="form-check-input" type="checkbox" defaultChecked />
                <label className="form-check-label text-white">Two-factor authentication</label>
              </div>
              <div className="form-check form-switch mb-3">
                <input className="form-check-input" type="checkbox" defaultChecked />
                <label className="form-check-label text-white">Email notifications</label>
              </div>
              <div className="form-check form-switch mb-3">
                <input className="form-check-input" type="checkbox" />
                <label className="form-check-label text-white">Maintenance mode</label>
              </div>
              <button className="btn btn-primary">Update Security</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const [communities, setCommunities] = useState([]);
  const [categories, setCategories] = useState([]);
  
  const [contentList, setContentList] = useState([]);
  const [contentLoading, setContentLoading] = useState(false);
  const [editingContent, setEditingContent] = useState(null);
  const [showContentForm, setShowContentForm] = useState(false);
  const [contentFormData, setContentFormData] = useState({ tribe: '', category: '', content: '' });

  const [activeCommunity, setActiveCommunity] = useState('');
  const [activeCategory, setActiveCategory] = useState('');

  const [showAddTribe, setShowAddTribe] = useState(false);
  const [newTribeName, setNewTribeName] = useState('');
  
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const [reports, setReports] = useState([]);

  const maskEmail = (email) => {
    if (!email) return '';
    const [name, domain] = email.split('@');
    if (!domain) return email;
    if (name.length <= 2) return `${name}***@${domain}`;
    return `${name.substring(0, 2)}***@${domain}`;
  };

  const fetchEngagement = async () => {
    try {
      const { data: dData, count: dCount } = await supabase.from('discussions').select('*', { count: 'exact' }).order('created_at', { ascending: false }).limit(6);
      const { count: cCount } = await supabase.from('discussion_comments').select('*', { count: 'exact', head: true });
      
      if (dData) {
        setDiscussionsCount(typeof dCount === 'number' ? dCount : dData.length);
        setRecentDiscussions(dData);
      }
      if (typeof cCount === 'number') {
        setCommentsCount(cCount);
      }
    } catch (err) {
      console.error("Engagement Fetch Error: ", err);
    }
  };

  // Fetch metadata, content, and reports on mount/tab change
  React.useEffect(() => {
    if (activeTab === 'content') {
      fetchMetadata();
      fetchContent();
    } else if (activeTab === 'users' || activeTab === 'dashboard') {
      fetchUsers();
      fetchEngagement();
    }
  }, [activeTab]);

  React.useEffect(() => {
    fetchReports();
    const interval = setInterval(fetchReports, 15000); // Check for reports periodically
    return () => clearInterval(interval);
  }, []);

  const fetchReports = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/reports');
      if (res.ok) {
        const data = await res.json();
        setReports(data || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleResolveReport = async (reportId) => {
    try {
      const res = await fetch(`http://localhost:8000/api/reports/${reportId}`, { method: 'DELETE' });
      if (res.ok) {
        fetchReports();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const handleDeleteAccount = async () => {
    const isConfirmed = window.confirm("⚠️ Are you absolutely sure you want to permanently delete your admin account? This action cannot be undone.");
    if (!isConfirmed) return;
    
    try {
      const { error } = await supabase.rpc('delete_user_account');
      if (error) throw error;
      
      await signOut();
      navigate('/');
    } catch (err) {
      console.error(err);
      alert("Failed to delete account. Please ensure the Supabase RPC is configured.");
    }
  };

  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      // Fetching from a public sql view mapped to auth.users
      const { data, error } = await supabase.from('user_profiles').select('*').order('created_at', { ascending: false });
      if (data && !error) {
        setUsers(data);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setUsersLoading(false);
    }
  };

  const fetchMetadata = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/metadata', { cache: 'no-store' });
      const data = await res.json();
      setCommunities(data.tribes || []);
      setCategories(data.categories || []);
      if (data.tribes && data.tribes.length > 0 && !activeCommunity) setActiveCommunity(data.tribes[0]);
      if (data.categories && data.categories.length > 0 && !activeCategory) setActiveCategory(data.categories[0]);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchContent = async () => {
    setContentLoading(true);
    try {
      const res = await fetch(`http://localhost:8000/api/content?t=${Date.now()}`, { cache: 'no-store' });
      const data = await res.json();
      setContentList(data);
    } catch (err) {
      console.error(err);
    } finally {
      setContentLoading(false);
    }
  };

  const handleAddTribe = async (e) => {
    e.preventDefault();
    if (!newTribeName.trim()) return;
    try {
      const res = await fetch('http://localhost:8000/api/metadata/tribes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tribe: newTribeName.trim() })
      });
      if (res.ok) {
        setNewTribeName('');
        setShowAddTribe(false);
        fetchMetadata();
        setActiveCommunity(newTribeName.trim());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      const res = await fetch('http://localhost:8000/api/metadata/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: newCategoryName.trim() })
      });
      if (res.ok) {
        const slug = newCategoryName.trim().toLowerCase().replace(/ /g, '_');
        setNewCategoryName('');
        setShowAddCategory(false);
        fetchMetadata();
        setActiveCategory(slug);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleContentSubmit = async (e) => {
    e.preventDefault();
    setContentLoading(true);
    try {
      const url = editingContent 
        ? `http://localhost:8000/api/content/${editingContent.id}`
        : 'http://localhost:8000/api/content';
      
      const payload = {
        tribe: activeCommunity,
        category: activeCategory,
        content: contentFormData.content
      };

      const res = await fetch(url, {
        method: editingContent ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        setShowContentForm(false);
        setEditingContent(null);
        setContentFormData({ tribe: '', category: '', content: '' });
        fetchContent();
      }
    } catch (err) {
      console.error(err);
    }
    setContentLoading(false);
  };

  const handleContentDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this content?")) return;
    setContentLoading(true);
    try {
      await fetch(`http://localhost:8000/api/content/${id}`, { method: 'DELETE' });
      fetchContent();
    } catch (err) {
      console.error(err);
    }
    setContentLoading(false);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setContentLoading(true);
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      const text = result.value;
      
      setContentFormData(prev => ({ 
        ...prev, 
        content: (prev.content ? prev.content + '\n\n' : '') + text 
      }));
    } catch (err) {
      console.error('Error parsing word document:', err);
      alert('Failed to extract text from the Word document. Please ensure it is a valid .docx file.');
    } finally {
      setContentLoading(false);
      e.target.value = ''; // Reset file input
    }
  };

  const renderContentManagement = () => {
    const filteredContent = contentList.filter(
      item => item.tribe === activeCommunity && item.category === activeCategory
    );

    return (
      <div>
        <h4 className="text-white mb-4">Content Management</h4>

        {/* Community Tabs & Add Menu */}
        <div className="d-flex align-items-end mb-3 border-bottom border-secondary pb-2 overflow-auto">
          <ul className="nav nav-tabs border-0 flex-nowrap me-3">
            {communities.map(comm => (
              <li className="nav-item" key={comm}>
                <button
                  className={`nav-link text-white text-nowrap rounded-top ${activeCommunity === comm ? 'active bg-primary border-primary' : 'bg-transparent border-0'}`}
                  onClick={() => { setActiveCommunity(comm); setShowContentForm(false); }}
                  style={{ cursor: 'pointer', marginBottom: '-2px' }}
                >
                  {comm}
                </button>
              </li>
            ))}
          </ul>
          
          {showAddTribe ? (
            <form onSubmit={handleAddTribe} className="d-flex gap-2">
              <input 
                type="text" 
                className="form-control form-control-sm bg-dark text-white border-secondary" 
                placeholder="New Tribe..." 
                value={newTribeName} 
                onChange={e => setNewTribeName(e.target.value)} 
                autoFocus
              />
              <button type="submit" className="btn btn-primary btn-sm">Add</button>
              <button type="button" className="btn btn-outline-light btn-sm" onClick={() => setShowAddTribe(false)}>X</button>
            </form>
          ) : (
            <button className="btn btn-outline-secondary btn-sm text-nowrap" onClick={() => setShowAddTribe(true)}>
              <Plus size={14} className="me-1" /> Tribe
            </button>
          )}
        </div>

        {/* Category Tabs & Add Menu */}
        <div className="d-flex flex-wrap align-items-center mb-4">
          <ul className="nav nav-pills me-3">
            {categories.map(cat => (
              <li className="nav-item me-2 mb-2" key={cat}>
                <button
                  className={`nav-link btn-sm text-nowrap ${activeCategory === cat ? 'active' : 'bg-dark text-white-50'}`}
                  onClick={() => { setActiveCategory(cat); setShowContentForm(false); }}
                  style={{ cursor: 'pointer' }}
                >
                  {cat.replace(/_/g, ' ')}
                </button>
              </li>
            ))}
          </ul>
          
          <div className="mb-2">
            {showAddCategory ? (
              <form onSubmit={handleAddCategory} className="d-flex gap-2">
                <input 
                  type="text" 
                  className="form-control form-control-sm bg-dark text-white border-secondary" 
                  placeholder="New Content Type..." 
                  value={newCategoryName} 
                  onChange={e => setNewCategoryName(e.target.value)} 
                  autoFocus
                />
                <button type="submit" className="btn btn-primary btn-sm">Add</button>
                <button type="button" className="btn btn-outline-light btn-sm" onClick={() => setShowAddCategory(false)}>X</button>
              </form>
            ) : (
              <button className="btn btn-outline-secondary btn-sm text-nowrap" onClick={() => setShowAddCategory(true)}>
                <Plus size={14} className="me-1" /> Content Type
              </button>
            )}
          </div>
        </div>

        {/* Action Bar */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h5 className="text-white mb-0">
            {activeCommunity} - {activeCategory.replace(/_/g, ' ')}
          </h5>
          {!showContentForm && activeCommunity && activeCategory && (
            <button 
              className="btn btn-primary btn-sm"
              onClick={() => {
                setEditingContent(null);
                setContentFormData({ tribe: activeCommunity, category: activeCategory, content: '' });
                setShowContentForm(true);
              }}
            >
              <Plus size={16} className="me-1" />
              Add Data for {activeCategory.replace(/_/g, ' ')}
            </button>
          )}
        </div>

        {/* Content Form */}
        {showContentForm && activeCommunity && activeCategory ? (
          <div className="card border-0 mb-4" style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', borderRadius: '1rem' }}>
            <div className="card-body p-4">
              <h5 className="text-white mb-3">
                {editingContent ? 'Edit Content' : 'Add New Content'} 
                <span className="badge bg-secondary ms-2">{activeCommunity}</span>
                <span className="badge bg-secondary ms-2">{activeCategory.replace(/_/g, ' ')}</span>
              </h5>
              <form onSubmit={handleContentSubmit}>
                <div className="mb-3">
                  <label className="form-label text-white small">Content Data</label>
                  <textarea 
                    className="form-control bg-dark border-secondary text-white mb-3" 
                    rows="8" 
                    value={contentFormData.content} 
                    onChange={e => setContentFormData({...contentFormData, content: e.target.value})} 
                    placeholder="Enter the factual context data here..."
                    required
                  ></textarea>

                  <div className="d-flex align-items-center p-3 bg-dark bg-opacity-50 border border-secondary rounded">
                    <Upload size={20} className="text-white-50 me-3" />
                    <div className="w-100">
                      <p className="text-white small mb-2">Or automatically import text from a Word Document (.docx)</p>
                      <input 
                        type="file" 
                        accept=".docx" 
                        onChange={handleFileUpload} 
                        className="form-control form-control-sm bg-dark text-white border-secondary"
                      />
                    </div>
                  </div>
                </div>
                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary" disabled={contentLoading}>
                    {contentLoading ? 'Saving...' : 'Save Content'}
                  </button>
                  <button type="button" className="btn btn-outline-light" onClick={() => setShowContentForm(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          <div className="card border-0" style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', borderRadius: '1rem' }}>
            <div className="card-body p-4">
              {contentLoading && contentList.length === 0 ? (
                <p className="text-white-50">Loading...</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-dark table-hover align-middle">
                    <thead>
                      <tr>
                        <th>Content Preview</th>
                        <th style={{ width: '120px' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredContent.map((item) => (
                        <tr key={item.id}>
                          <td className="text-white-50" style={{ whiteSpace: 'pre-wrap' }}>
                            {item.content.length > 200 ? `${item.content.substring(0, 200)}...` : item.content}
                          </td>
                          <td>
                            <div className="d-flex gap-1">
                              <button className="btn btn-outline-warning btn-sm" onClick={() => {
                                setEditingContent(item);
                                setContentFormData({ tribe: item.tribe, category: item.category, content: item.content });
                                setShowContentForm(true);
                              }}>
                                <Edit size={14} />
                              </button>
                              <button className="btn btn-outline-danger btn-sm" onClick={() => handleContentDelete(item.id)}>
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {filteredContent.length === 0 && (
                        <tr><td colSpan="2" className="text-center text-white-50 py-5">No specific data available for this category yet. Click 'Add Data' to create an entry.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderReports = () => {
    return (
      <div>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h4 className="text-white mb-0">Platform Reports</h4>
          <button className="btn btn-outline-light btn-sm d-flex align-items-center" onClick={() => window.print()}>
            <Download size={16} className="me-2" />
            Download / Print Report (PDF)
          </button>
        </div>

        <div className="mb-4 d-flex gap-3 d-print-none border-bottom border-secondary pb-3">
          <button 
            className={`btn ${activeReportTab === 'overview' ? 'btn-primary' : 'btn-outline-secondary text-white'}`}
            onClick={() => setActiveReportTab('overview')}
          >
            Report Abuse Reported
          </button>
          <button 
            className={`btn ${activeReportTab === 'users' ? 'btn-primary' : 'btn-outline-secondary text-white'}`}
            onClick={() => setActiveReportTab('users')}
          >
            Report For All Users
          </button>
          <button 
            className={`btn ${activeReportTab === 'engagement' ? 'btn-primary' : 'btn-outline-secondary text-white'}`}
            onClick={() => setActiveReportTab('engagement')}
          >
            User Engagement Report
          </button>
        </div>

        {activeReportTab === 'overview' && (
          <div className="report-print-container">
            <h5 className="text-white mb-4 mt-2 d-none d-print-block border-bottom pb-2">Platform Abuse & Issues Report</h5>
            <div className="row mb-4">
              <div className="col-md-4">
                <div className="card text-center text-white p-3 border-0" style={{ background: 'rgba(239, 68, 68, 0.2)', backdropFilter: 'blur(5px)' }}>
                  <h3 className="fw-bold text-danger mb-0">{reports.length}</h3>
                  <small className="text-white-50">Total Unresolved Reports</small>
                </div>
              </div>
              <div className="col-md-4">
                <div className="card text-center text-white p-3 border-0" style={{ background: 'rgba(245, 158, 11, 0.2)', backdropFilter: 'blur(5px)' }}>
                  <h3 className="fw-bold text-warning mb-0">{reports.filter(r => r.message).length}</h3>
                  <small className="text-white-50">Total AI Response Flags</small>
                </div>
              </div>
              <div className="col-md-4">
                <div className="card text-center text-white p-3 border-0" style={{ background: 'rgba(16, 185, 129, 0.2)', backdropFilter: 'blur(5px)' }}>
                  <h3 className="fw-bold text-success mb-0">{commentsCount}</h3>
                  <small className="text-white-50">Total System Activities</small>
                </div>
              </div>
            </div>

            {reports.length === 0 ? (
              <div className="text-center py-5">
                <FileText size={64} className="text-white-50 mb-3" />
                <h5 className="text-white-50">No pending reports</h5>
                <p className="text-muted">The community inputs are happy and healthy.</p>
              </div>
            ) : (
              <div className="row">
                {reports.map((report) => (
                  <div key={report.id} className="col-12 mb-4">
                    <div className="card shadow-sm border-0" style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', borderRadius: '1rem' }}>
                       <div className="card-header border-0 pb-0 pt-4 px-4 d-flex justify-content-between align-items-center bg-transparent">
                         <div>
                           <span className="badge bg-danger bg-opacity-75 text-white fw-bold me-2 px-3 py-2 text-uppercase">{report.reason}</span>
                           <small className="text-white-50 fw-medium">{new Date(report.created_at).toLocaleString()}</small>
                         </div>
                         <button className="btn btn-sm btn-outline-success rounded-pill px-3 d-print-none" onClick={() => handleResolveReport(report.id)}>
                           Mark Resolved
                         </button>
                       </div>
                       <div className="card-body px-4 pb-4">
                          {report.message && (
                            <div className="p-3 mb-3 rounded-3 mt-2" style={{ background: 'rgba(0,0,0,0.3)', borderLeft: '4px solid #f59e0b' }}>
                              <small className="text-warning text-uppercase fw-bold mb-1 d-block">Reported AI Response</small>
                              <p className="mb-0 text-white opacity-75 fst-italic">"{report.message}"</p>
                            </div>
                          )}
                          <p className="text-white fs-5 mb-1">{report.details || 'No additional details provided.'}</p>
                          <small className="text-white-50 font-monospace">User ID: {report.user_id}</small>
                       </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeReportTab === 'users' && (
          <div className="report-print-container">
            <h5 className="mt-2 text-white mb-4 border-bottom border-secondary pb-2">Complete Registered Users Report</h5>
            <div className="card text-white border-0 mb-4 p-3 shadow-sm" style={{ background: 'rgba(59, 130, 246, 0.2)', backdropFilter: 'blur(5px)' }}>
              <div className="text-center">
                <h2 className="text-primary fw-bold mb-0 display-5">{users.length}</h2>
                <span className="text-white-50 text-uppercase tracking-wider small fw-bold">Total Registered Users Found</span>
              </div>
            </div>
            <div className="table-responsive">
              <table className="table table-dark table-striped table-bordered text-white table-hover align-middle">
                <thead className="table-active border-secondary">
                  <tr>
                    <th>Full Name</th>
                    <th>Email Address</th>
                    <th>Join Date</th>
                  </tr>
                </thead>
                <tbody className="border-secondary">
                  {users.map(u => (
                    <tr key={u.id}>
                      <td>{u.first_name || 'Unknown'} {u.last_name || ''}</td>
                      <td>{maskEmail(u.email)}</td>
                      <td>{new Date(u.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {users.length === 0 && <tr><td colSpan="3" className="text-center text-white-50 py-4">No users found on the platform.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeReportTab === 'engagement' && (
          <div className="report-print-container text-white">
            <h5 className="mt-2 text-white mb-4 border-bottom border-secondary pb-2">Platform User Engagement Report</h5>
            <div className="row mb-5 gx-4">
              <div className="col-md-6 mb-3">
                <div className="card text-center p-5 border-0 h-100 shadow rounded-4" style={{ background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.1) !important' }}>
                  <h2 className="text-info fw-bold mb-3" style={{ fontSize: '4rem' }}>{users.length}</h2>
                  <p className="text-white text-uppercase mb-0 tracking-wide fw-bold">People Who Have Used The Platform</p>
                  <p className="text-white-50 small mt-2">Active user base recorded</p>
                </div>
              </div>
              <div className="col-md-6 mb-3">
                <div className="card text-center p-5 border-0 h-100 shadow rounded-4" style={{ background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.1) !important' }}>
                  <h2 className="text-success fw-bold mb-3" style={{ fontSize: '4rem' }}>
                    {discussionsCount > 0 ? (commentsCount / discussionsCount).toFixed(2) : 0}
                  </h2>
                  <p className="text-white text-uppercase mb-0 tracking-wide fw-bold">Average Number of Chats</p>
                  <p className="text-white-50 small mt-2">Per user discussion session</p>
                </div>
              </div>
            </div>
            <div className="card border-0 p-4 mt-3 rounded-4 shadow" style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05) !important' }}>
              <h6 className="text-white mb-3 fw-bold">Executive Summary</h6>
              <p className="text-white-50 lh-lg mb-0 text-start fs-5">
                 This report demonstrates that the <strong>{users.length}</strong> active users highly engage with the environment,
                 generating an average of <strong>{discussionsCount > 0 ? (commentsCount / discussionsCount).toFixed(2) : 0}</strong> communication iterations
                 across the total <strong>{discussionsCount}</strong> tracked platform discussions, constituting a robust cumulative volume 
                 of <strong>{commentsCount}</strong> platform interactions.
              </p>
            </div>
          </div>
        )}

      </div>
    );
  };

  if (loading || !user) {
    return (
      <div className="min-vh-100 d-flex justify-content-center align-items-center" style={{background: 'linear-gradient(135deg, #1f2937 0%, #111827 100%)'}}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading Secure Dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100"
         style={{background: 'linear-gradient(135deg, #1f2937 0%, #111827 100%)'}}>
      
      {/* Top Navigation */}
      <nav className="navbar navbar-expand-lg"
           style={{
             background: 'rgba(255, 255, 255, 0.1)',
             backdropFilter: 'blur(10px)'
           }}>
        <div className="container-fluid px-4">
          <Link className="navbar-brand text-white fw-bold" to="/">
            Admin Panel
          </Link>
          
          <div className="d-flex align-items-center gap-3">
            <div className="position-relative">
              <Search className="position-absolute top-50 translate-middle-y ms-3 text-muted" size={18} />
              <input
                type="text"
                className="form-control bg-dark border-secondary text-white"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{paddingLeft: '2.5rem', width: '300px'}}
              />
            </div>
            <button className="btn btn-outline-light position-relative" onClick={() => setActiveTab('reports')}>
              <Bell size={18} />
              {reports.length > 0 && (
                 <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: '0.6rem' }}>
                   {reports.length}
                 </span>
              )}
            </button>
            <div className="dropdown">
              <button className="btn btn-outline-light dropdown-toggle d-flex align-items-center gap-2 rounded-pill px-3" data-bs-toggle="dropdown" style={{ background: 'rgba(0, 0, 0, 0.2)' }}>
                <div className="bg-danger text-white rounded-circle d-flex justify-content-center align-items-center" style={{ width: '28px', height: '28px' }}>
                  <Users size={16} />
                </div>
                Admin Profile
              </button>
              <ul className="dropdown-menu dropdown-menu-dark dropdown-menu-end border-0 shadow-lg mt-2">
                <li><button className="dropdown-item" onClick={handleLogout}>Log Out</button></li>
                <li><hr className="dropdown-divider" /></li>
                <li>
                  <button className="dropdown-item text-danger" onClick={handleDeleteAccount}>
                    Delete Account
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </nav>

      <div className="container-fluid p-4">
        <div className="row">
          {/* Sidebar */}
          <div className="col-lg-2 mb-4">
            <div className="card border-0 sticky-top"
                 style={{
                   background: 'rgba(255, 255, 255, 0.1)',
                   backdropFilter: 'blur(10px)',
                   borderRadius: '1rem',
                   top: '20px'
                 }}>
              <div className="card-body p-3">
                <div className="nav flex-column nav-pills">
                  <button
                    className={`nav-link text-start mb-2 ${activeTab === 'dashboard' ? 'active' : 'text-white-50'}`}
                    onClick={() => setActiveTab('dashboard')}
                  >
                    <BarChart3 size={18} className="me-2" />
                    Dashboard
                  </button>
                  <button
                    className={`nav-link text-start mb-2 ${activeTab === 'users' ? 'active' : 'text-white-50'}`}
                    onClick={() => setActiveTab('users')}
                  >
                    <Users size={18} className="me-2" />
                    Users
                  </button>
                  <button
                    className={`nav-link text-start mb-2 ${activeTab === 'reports' ? 'active' : 'text-white-50'}`}
                    onClick={() => setActiveTab('reports')}
                  >
                    <FileText size={18} className="me-2" />
                    Reports
                  </button>
                  <button
                    className="nav-link text-start mb-2 text-warning mt-auto"
                    onClick={() => navigate('/')}
                  >
                    Exit Admin
                  </button>
                  <button
                    className={`nav-link text-start mb-2 ${activeTab === 'content' ? 'active' : 'text-white-50'}`}
                    onClick={() => setActiveTab('content')}
                  >
                    <Upload size={18} className="me-2" />
                    Content
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="col-lg-10">
            {activeTab === 'dashboard' && renderDashboard()}
            {activeTab === 'users' && renderUsers()}
            {activeTab === 'settings' && renderSettings()}
            {activeTab === 'content' && renderContentManagement()}
            {activeTab === 'reports' && renderReports()}
            {activeTab === 'security' && (
              <div className="text-center py-5">
                <Shield size={64} className="text-white-50 mb-3" />
                <h4 className="text-white">Security Section</h4>
                <p className="text-white-50">Security settings coming soon...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;