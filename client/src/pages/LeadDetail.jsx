import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

function LeadDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchLead();
  }, [id]);

  const fetchLead = async () => {
    try {
      const response = await axios.get(`/leads/${id}`);
      setLead(response.data.data);
      setFormData(response.data.data);
    } catch (error) {
      console.error('Error fetching lead:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(`/leads/${id}`, formData);
      setLead(response.data.data);
      setEditing(false);
    } catch (error) {
      console.error('Error updating lead:', error);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      try {
        await axios.delete(`/leads/${id}`);
        navigate('/leads');
      } catch (error) {
        console.error('Error deleting lead:', error);
      }
    }
  };

  const handleFollowUp = async () => {
    try {
      const response = await axios.post(`/leads/${id}/follow-up`);
      setLead(response.data.data);
    } catch (error) {
      console.error('Error marking for follow-up:', error);
    }
  };

  if (loading) {
    return <div className="loading">Loading lead details...</div>;
  }

  if (!lead) {
    return <div className="error">Lead not found</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>{lead.name}</h1>
        <div>
          <button 
            onClick={() => setEditing(!editing)}
            className="btn btn-primary"
            style={{ marginRight: '1rem' }}
          >
            {editing ? 'Cancel' : 'Edit'}
          </button>
          <button 
            onClick={handleFollowUp}
            className="btn btn-secondary"
            style={{ marginRight: '1rem' }}
          >
            Mark for Follow-up
          </button>
          <button 
            onClick={handleDelete}
            className="btn btn-danger"
          >
            Delete
          </button>
        </div>
      </div>

      {editing ? (
        <div className="card">
          <h2>Edit Lead</h2>
          <form onSubmit={handleUpdate}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
              
              <div className="form-group">
                <label>Phone</label>
                <input
                  type="tel"
                  className="form-control"
                  value={formData.phone || ''}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
              </div>
              
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={formData.email || ''}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>
              
              <div className="form-group">
                <label>Lead Source</label>
                <select
                  className="form-control"
                  value={formData.leadSource || ''}
                  onChange={(e) => setFormData({...formData, leadSource: e.target.value})}
                >
                  <option value="manual">Manual</option>
                  <option value="website">Website</option>
                  <option value="gmb">Google My Business</option>
                  <option value="cold-email">Cold Email</option>
                  <option value="referral">Referral</option>
                  <option value="social-media">Social Media</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Service Type</label>
                <select
                  className="form-control"
                  value={formData.serviceType || ''}
                  onChange={(e) => setFormData({...formData, serviceType: e.target.value})}
                >
                  <option value="collision-repair">Collision Repair</option>
                  <option value="dent-removal">Dent Removal</option>
                  <option value="paint-work">Paint Work</option>
                  <option value="glass-repair">Glass Repair</option>
                  <option value="detailing">Detailing</option>
                  <option value="other">Other</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Status</label>
                <select
                  className="form-control"
                  value={formData.status || ''}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                >
                  <option value="new">New</option>
                  <option value="quote-sent">Quote Sent</option>
                  <option value="follow-up">Follow-up</option>
                  <option value="booked">Booked</option>
                  <option value="closed-won">Closed Won</option>
                  <option value="closed-lost">Closed Lost</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Estimated Value</label>
                <input
                  type="number"
                  className="form-control"
                  value={formData.estimatedValue || ''}
                  onChange={(e) => setFormData({...formData, estimatedValue: e.target.value})}
                  min="0"
                />
              </div>
              
              <div className="form-group">
                <label>Tags (comma-separated)</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.tags ? formData.tags.join(', ') : ''}
                  onChange={(e) => setFormData({...formData, tags: e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag)})}
                />
              </div>
            </div>
            
            <div className="form-group">
              <label>Notes</label>
              <textarea
                className="form-control"
                rows="4"
                value={formData.notes || ''}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
              />
            </div>
            
            <button type="submit" className="btn btn-success">
              Update Lead
            </button>
          </form>
        </div>
      ) : (
        <div className="card">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
            <div>
              <h3>Contact Information</h3>
              <p><strong>Email:</strong> {lead.email}</p>
              <p><strong>Phone:</strong> {lead.phone}</p>
            </div>
            
            <div>
              <h3>Lead Details</h3>
              <p><strong>Source:</strong> {lead.leadSource}</p>
              <p><strong>Service Type:</strong> {lead.serviceType}</p>
              <p><strong>Status:</strong> 
                <span className={`status-badge status-${lead.status}`} style={{ marginLeft: '0.5rem' }}>
                  {lead.status}
                </span>
              </p>
              <p><strong>Estimated Value:</strong> ${lead.estimatedValue || 0}</p>
            </div>
            
            <div>
              <h3>Timeline</h3>
              <p><strong>Created:</strong> {new Date(lead.createdAt).toLocaleString()}</p>
              <p><strong>Last Updated:</strong> {new Date(lead.updatedAt).toLocaleString()}</p>
              <p><strong>Last Contact:</strong> {new Date(lead.lastContactDate).toLocaleString()}</p>
              {lead.followUpFlag && (
                <p><strong>Follow-up Flagged:</strong> {new Date(lead.followUpDate).toLocaleString()}</p>
              )}
            </div>
          </div>
          
          {lead.tags && lead.tags.length > 0 && (
            <div style={{ marginTop: '2rem' }}>
              <h3>Tags</h3>
              {lead.tags.map(tag => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>
          )}
          
          {lead.notes && (
            <div style={{ marginTop: '2rem' }}>
              <h3>Notes</h3>
              <p style={{ whiteSpace: 'pre-wrap' }}>{lead.notes}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default LeadDetail;
