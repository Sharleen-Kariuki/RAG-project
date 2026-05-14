import React from 'react';
import { Download, FileText, Trash2 } from 'lucide-react';

const AdminReports = ({
  activeReportTab,
  setActiveReportTab,
  reports,
  users,
  discussionsCount,
  commentsCount,
  downloads,
  downloadSearchTerm,
  setDownloadSearchTerm,
  downloadsLoading,
  handleResolveReport,
  handleDeleteReport,
  maskEmail
}) => {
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
        <button
          className={`btn ${activeReportTab === 'downloads' ? 'btn-primary' : 'btn-outline-secondary text-white'}`}
          onClick={() => setActiveReportTab('downloads')}
        >
          Download Activity Report
        </button>
      </div>

      {activeReportTab === 'overview' && (
        <div className="report-print-container">
          <h5 className="text-white mb-4 mt-2 d-none d-print-block border-bottom pb-2">Platform Abuse & Issues Report</h5>
          <div className="row mb-4">
            <div className="col-md-4">
              <div className="card text-center text-white p-3 border-0" style={{ background: 'rgba(239, 68, 68, 0.2)', backdropFilter: 'blur(5px)' }}>
                <h3 className="fw-bold text-danger mb-0">{reports.filter(r => r.status !== 'resolved').length}</h3>
                <small className="text-white-50">Pending Reports</small>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card text-center text-white p-3 border-0" style={{ background: 'rgba(16, 185, 129, 0.2)', backdropFilter: 'blur(5px)' }}>
                <h3 className="fw-bold text-success mb-0">{reports.filter(r => r.status === 'resolved').length}</h3>
                <small className="text-white-50">Resolved Reports</small>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card text-center text-white p-3 border-0" style={{ background: 'rgba(245, 158, 11, 0.2)', backdropFilter: 'blur(5px)' }}>
                <h3 className="fw-bold text-warning mb-0">{reports.filter(r => r.message).length}</h3>
                <small className="text-white-50">AI Response Flags</small>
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
                        {report.status === 'resolved' ? (
                          <span className="badge bg-success bg-opacity-75 text-white fw-bold me-2 px-3 py-2 text-uppercase">RESOLVED</span>
                        ) : (
                          <span className="badge bg-danger bg-opacity-75 text-white fw-bold me-2 px-3 py-2 text-uppercase">{report.reason}</span>
                        )}
                        <small className="text-white-50 fw-medium">{new Date(report.created_at).toLocaleString()}</small>
                      </div>
                      <div className="d-flex gap-2">
                        {report.status !== 'resolved' && (
                          <button className="btn btn-sm btn-outline-success rounded-pill px-3 d-print-none" onClick={() => handleResolveReport(report.id)}>
                            Mark Resolved
                          </button>
                        )}
                        <button className="btn btn-sm btn-outline-danger rounded-pill px-3 d-print-none" onClick={() => handleDeleteReport(report.id)}>
                          Delete Record
                        </button>
                      </div>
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

      {activeReportTab === 'downloads' && (
        <div className="report-print-container">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mt-2 text-white mb-0">Detailed Download Activity</h5>
            <div className="d-print-none">
              <input
                type="text"
                className="form-control form-control-sm bg-dark text-white border-secondary"
                placeholder="Search files or chats..."
                value={downloadSearchTerm}
                onChange={(e) => setDownloadSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="row mb-4">
            <div className="col-md-4">
              <div className="card text-center p-4 border-0 shadow rounded-4" style={{ background: 'rgba(249, 115, 22, 0.15)', backdropFilter: 'blur(10px)', border: '1px solid rgba(249, 115, 22, 0.2) !important' }}>
                <h2 className="text-warning fw-bold mb-1">{downloads.length}</h2>
                <p className="text-white small text-uppercase mb-0 fw-bold">Total File Downloads</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card text-center p-4 border-0 shadow rounded-4" style={{ background: 'rgba(59, 130, 246, 0.15)', backdropFilter: 'blur(10px)', border: '1px solid rgba(59, 130, 246, 0.2) !important' }}>
                <h2 className="text-primary fw-bold mb-1">{[...new Set(downloads.map(d => d.user_id))].length}</h2>
                <p className="text-white small text-uppercase mb-0 fw-bold">Unique Users Downloading</p>
              </div>
            </div>
          </div>

          <div className="card border-0" style={{ background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(10px)', borderRadius: '1rem' }}>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-dark table-hover align-middle mb-0">
                  <thead className="table-dark border-bottom border-secondary">
                    <tr>
                      <th className="px-4 py-3">Chat Title</th>
                      <th className="py-3">File Name</th>
                      <th className="py-3 text-end px-4">Download Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {downloads
                      .filter(dl => 
                        (dl.chat_title || '').toLowerCase().includes(downloadSearchTerm.toLowerCase()) || 
                        (dl.file_name || '').toLowerCase().includes(downloadSearchTerm.toLowerCase())
                      )
                      .map((dl) => (
                      <tr key={dl.id} className="border-bottom border-secondary border-opacity-10">
                        <td className="px-4 py-3">
                          <span className="fw-medium text-white">{dl.chat_title}</span>
                        </td>
                        <td className="py-3">
                          <code className="text-info small">{dl.file_name}</code>
                        </td>
                        <td className="py-3 text-end px-4 text-white-50">
                          {new Date(dl.download_timestamp).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                    {downloads.length === 0 && !downloadsLoading && (
                      <tr>
                        <td colSpan="3" className="text-center py-5 text-white-50">
                          No download activity matches your filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminReports;
