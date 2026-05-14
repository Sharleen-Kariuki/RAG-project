import React, { useState, useRef } from 'react';
import { jsPDF } from 'jspdf';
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
  MessageSquare,
  LogOut
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import * as mammoth from 'mammoth';
import AdminDashboard from '../components/admin/AdminDashboard';
import AdminReports from '../components/admin/AdminReports';
import AdminContent from '../components/admin/AdminContent';

const AdminPage = () => {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!loading) {
      if (!user) {
        navigate('/login');
      } else if (user.role !== 'admin') {
        // Use role-based security instead of hardcoded emails
        navigate('/dashboard');
      }
    }
  }, [user, loading, navigate]);

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [discussionsCount, setDiscussionsCount] = useState(0);
  const [commentsCount, setCommentsCount] = useState(0);
  const [recentDiscussions, setRecentDiscussions] = useState([]);
  const [activeReportTab, setActiveReportTab] = useState('overview');
  const [downloads, setDownloads] = useState([]);
  const [downloadsLoading, setDownloadsLoading] = useState(false);
  const [downloadSearchTerm, setDownloadSearchTerm] = useState('');
  const [profileData, setProfileData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || ''
  });

  const stats = [
    { title: 'Total Users', value: usersLoading ? '...' : (users.length > 0 ? users.length.toString() : '0'), change: 'Live', icon: Users, color: '#3B82F6' },
    { title: 'Discussions', value: discussionsCount.toString(), change: 'Community', icon: MessageSquare, color: '#10B981' },
    { title: 'Total Replies', value: commentsCount.toString(), change: 'Engagement', icon: MessageCircle, color: '#F59E0B' },
    { title: 'PDF Downloads', value: downloadsLoading ? '...' : downloads.length.toString(), change: 'Saved', icon: Download, color: '#F97316' },
    { title: 'Open Reports', value: 'Live', change: 'Moderation', icon: Shield, color: '#EF4444' }
  ];

  const [dailyAnalytics, setDailyAnalytics] = useState([]);

  React.useEffect(() => {
    if (users.length === 0) return;
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const metrics = [];

    // Loop backwards for the absolute exact last 7 days window
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dayName = days[d.getDay()];

      const dayStart = new Date(d.setHours(0, 0, 0, 0));
      const dayEnd = new Date(d.setHours(23, 59, 59, 999));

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

  React.useEffect(() => {
    fetchDownloads();
  }, [activeReportTab]);

  const fetchDownloads = async () => {
    setDownloadsLoading(true);
    try {
      const { data, error } = await supabase
        .from('download_logs')
        .select('*')
        .order('download_timestamp', { ascending: false });
      
      if (error) {
        console.error("Error fetching downloads:", error);
        alert(`Failed to load downloads: ${error.message}. Please check if the table exists and if RLS allows SELECT.`);
      } else if (data) {
        setDownloads(data);
      }
    } catch (err) {
      console.error("Error fetching downloads:", err);
    } finally {
      setDownloadsLoading(false);
    }
  };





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

  // Fetch users and engagement on mount/tab change
  React.useEffect(() => {
    if (activeTab === 'users' || activeTab === 'dashboard') {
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
      const res = await fetch(`http://localhost:8000/api/reports/${reportId}/resolve`, { method: 'POST' });
      if (res.ok) {
        fetchReports();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteReport = async (reportId) => {
    if (!window.confirm("Permanently delete this report record?")) return;
    try {
      const res = await fetch(`http://localhost:8000/api/reports/${reportId}`, { method: 'DELETE' });
      if (res.ok) {
        fetchReports();
      }
    } catch (err) {
      console.error(err);
    }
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

  const toggleUserRole = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    const confirmMsg = `Are you sure you want to ${newRole === 'admin' ? 'promote this user to ADMIN' : 'demote this admin to USER'}?`;
    if (!window.confirm(confirmMsg)) return;

    try {
      // Since user_profiles is a view, we update metadata via RPC or metadata update
      // For this implementation, we assume metadata update is mirrored to the view
      const { error } = await supabase.auth.admin.updateUserById(userId, {
        user_metadata: { role: newRole }
      });
      
      if (error) {
         // Fallback if admin auth is not available: try updating user_profiles table if it exists
         const { error: profileError } = await supabase
           .from('user_profiles')
           .update({ role: newRole })
           .eq('id', userId);
         
         if (profileError) throw profileError;
      }
      
      alert(`User role updated to ${newRole}!`);
      fetchUsers();
    } catch (err) {
      console.error(err);
      alert("Failed to update user role. Make sure you have the correct permissions.");
    }
  };

  const exportUsersToPDF = () => {
    if (users.length === 0) return;
    
    const doc = new jsPDF();
    const margin = 20;
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 20;

    // Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(249, 115, 22);
    doc.text("CAPSULE ADMIN", margin, y);
    
    y += 10;
    doc.setFontSize(14);
    doc.setTextColor(100, 100, 100);
    doc.text("Registered Platform Users Report", margin, y);
    
    y += 10;
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, margin, y);
    
    y += 15;
    
    // Table Headers
    doc.setFillColor(249, 115, 22);
    doc.rect(margin, y, pageWidth - (margin * 2), 10, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.text("Name", margin + 5, y + 7);
    doc.text("Email", margin + 60, y + 7);
    doc.text("Join Date", margin + 130, y + 7);
    
    y += 15;
    doc.setTextColor(50, 50, 50);
    doc.setFont("helvetica", "normal");

    users.forEach((u, index) => {
      // Alternating background for rows
      if (index % 2 === 0) {
        doc.setFillColor(245, 245, 245);
        doc.rect(margin, y - 5, pageWidth - (margin * 2), 10, 'F');
      }

      doc.text(`${u.first_name || ''} ${u.last_name || ''}`, margin + 5, y + 2);
      doc.text(u.email || '', margin + 60, y + 2);
      doc.text(new Date(u.created_at).toLocaleDateString(), margin + 130, y + 2);
      
      y += 10;

      // Page break check
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
    });

    doc.save(`capsule_users_report_${new Date().toISOString().split('T')[0]}.pdf`);
  };





  if (loading || !user) {
    return (
      <div className="min-vh-100 d-flex justify-content-center align-items-center" style={{ background: 'linear-gradient(135deg, #1f2937 0%, #111827 100%)' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading Secure Dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100"
      style={{ background: 'linear-gradient(135deg, #1f2937 0%, #111827 100%)' }}>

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

          <div className="d-flex align-items-center gap-3 ms-auto">
            <button className="btn btn-outline-light position-relative" onClick={() => setActiveTab('reports')}>
              <Bell size={18} />
              {reports.filter(r => r.status !== 'resolved').length > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: '0.6rem' }}>
                  {reports.filter(r => r.status !== 'resolved').length}
                </span>
              )}
            </button>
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
                    className={`nav-link text-start mb-2 ${activeTab === 'reports' ? 'active' : 'text-white-50'}`}
                    onClick={() => setActiveTab('reports')}
                  >
                    <FileText size={18} className="me-2" />
                    Reports
                  </button>
                  <button
                    className={`nav-link text-start mb-2 ${activeTab === 'content' ? 'active' : 'text-white-50'}`}
                    onClick={() => setActiveTab('content')}
                  >
                    <Upload size={18} className="me-2" />
                    Content
                  </button>

                   <div className=" pt-4 border-top border-light border-opacity-10">
              <button
                className="btn btn-outline-warning rounded-pill px-4"
                  onClick={async () => { await signOut(); navigate('/login'); }}
              >
                Exit Admin
              </button>
            </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="col-lg-10">
            {activeTab === 'dashboard' && <AdminDashboard stats={stats} dailyAnalytics={dailyAnalytics} recentDiscussions={recentDiscussions} />}
            {activeTab === 'content' && <AdminContent />}
            {activeTab === 'reports' && (
              <AdminReports 
                activeReportTab={activeReportTab}
                setActiveReportTab={setActiveReportTab}
                reports={reports}
                users={users}
                discussionsCount={discussionsCount}
                commentsCount={commentsCount}
                downloads={downloads}
                downloadSearchTerm={downloadSearchTerm}
                setDownloadSearchTerm={setDownloadSearchTerm}
                downloadsLoading={downloadsLoading}
                handleResolveReport={handleResolveReport}
                handleDeleteReport={handleDeleteReport}
                maskEmail={maskEmail}
              />
            )}
            
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;