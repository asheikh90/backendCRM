import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

function FollowUp() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFollowUpLeads();
  }, []);

  const fetchFollowUpLeads = async () => {
    try {
      const response = await axios.get('/leads/follow-up');
      setLeads(response.data.data);
    } catch (error) {
      console.error('Error fetching follow-up leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (leadId, newStatus) => {
    try {
      await axios.put(`/leads/${leadId}`, { status: newStatus });
      fetchFollowUpLeads();
    } catch (error) {
      console.error('Error updating lead status:', error);
    }
  };

  const clearFollowUpFlag = async (leadId) => {
    try {
      await axios.put(`/leads/${leadId}`, { followUpFlag: false });
      fetchFollowUpLeads();
    } catch (error) {
      console.error('Error clearing follow-up flag:', error);
    }
  };

  if (loading) {
    return <div className="loading">Loading follow-up leads...</div>;
  }

  return (
    <div>
      <h1>Follow-up Queue</h1>
      <p style={{ color: '#666', marginBottom: '2rem' }}>
        Leads that need attention or haven't been updated recently.
      </p>

      <div className="card">
        {leads.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Last Contact</th>
                <th>Follow-up Since</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {leads.map(lead => (
                <tr key={lead._id}>
                  <td>
                    <Link to={`/leads/${lead._id}`} style={{ textDecoration: 'none' }}>
                      {lead.name}
                    </Link>
                  </td>
                  <td>
                    <div>{lead.email}</div>
                    <div style={{ fontSize: '0.875rem', color: '#666' }}>{lead.phone}</div>
                  </td>
                  <td>
                    <select
                      className="form-control"
                      style={{ fontSize: '0.875rem', padding: '0.25rem' }}
                      value={lead.status}
                      onChange={(e) => handleStatusChange(lead._id, e.target.value)}
                    >
                      <option value="new">New</option>
                      <option value="quote-sent">Quote Sent</option>
                      <option value="follow-up">Follow-up</option>
                      <option value="booked">Booked</option>
                      <option value="closed-won">Closed Won</option>
                      <option value="closed-lost">Closed Lost</option>
                    </select>
                  </td>
                  <td>
                    {new Date(lead.lastContactDate).toLocaleDateString()}
                  </td>
                  <td>
                    {lead.followUpDate && new Date(lead.followUpDate).toLocaleDateString()}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link to={`/leads/${lead._id}`} className="btn btn-primary btn-sm">
                        View
                      </Link>
                      <button 
                        onClick={() => clearFollowUpFlag(lead._id)}
                        className="btn btn-secondary btn-sm"
                      >
                        Clear Flag
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <h3>🎉 All caught up!</h3>
            <p>No leads need follow-up right now.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default FollowUp;
