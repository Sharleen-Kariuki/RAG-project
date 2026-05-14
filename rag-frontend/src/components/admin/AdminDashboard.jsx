import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { MessageSquare } from 'lucide-react';

const AdminDashboard = ({ stats, dailyAnalytics, recentDiscussions }) => {
  return (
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
};

export default AdminDashboard;
