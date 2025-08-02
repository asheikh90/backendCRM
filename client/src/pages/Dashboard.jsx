import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentLeads, setRecentLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsResponse, leadsResponse] = await Promise.all([
        axios.get('/leads/stats'),
        axios.get('/leads?limit=5&sortBy=createdAt&sortOrder=desc')
      ]);
      
      setStats(statsResponse.data.data);
      setRecentLeads(leadsResponse.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  const getStatusColor = (status) => {
    const colors = {
      'new': '#3498db',
      'quote-sent': '#f39c12',
      'follow-up': '#e91e63',
      'booked': '#4caf50',
      'closed-won': '#2e7d32',
      'closed-lost': '#f44336'
    };
    return colors[status] || '#95a5a6';
  };

  return (
    <div>
      <h1>Dashboard</h1>
      
      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-number">{stats.totalLeads}</div>
            <div className="stat-label">Total Leads</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-number">{stats.followUpCount}</div>
            <div className="stat-label">Need Follow-up</div>
          </div>
          
          {stats.statusBreakdown.map(stat => (
            <div key={stat._id} className="stat-card">
              <div 
                className="stat-number" 
                style={{ color: getStatusColor(stat._id) }}
              >
                {stat.count}
              </div>
              <div className="stat-label">
                {stat._id.replace('-', ' ').toUpperCase()}
              </div>
            </div>
          ))}
        </div>
      )}
      
      <div className="card">
        <h2>Recent Leads</h2>
        {recentLeads.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Source</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {recentLeads.map(lead => (
                <tr key={lead._id}>
                  <td>{lead.name}</td>
                  <td>{lead.email}</td>
                  <td>{lead.leadSource}</td>
                  <td>
                    <span className={`status-badge status-${lead.status}`}>
                      {lead.status}
                    </span>
                  </td>
                  <td>{new Date(lead.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No leads found.</p>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
