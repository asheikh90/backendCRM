import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

function Leads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    leadSource: '',
    search: ''
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLead, setNewLead] = useState({
    name: '',
    phone: '',
    email: '',
    leadSource: 'manual',
    serviceType: 'collision-repair',
    notes: '',
    estimatedValue: ''
  });

  useEffect(() => {
    fetchLeads();
  }, [filters]);

  const fetchLeads = async () => {
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      
      const response = await axios.get(`/leads?${params}`);
      setLeads(response.data.data);
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const handleAddLead = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/leads', newLead);
      setShowAddForm(false);
      setNewLead({
        name: '',
        phone: '',
        email: '',
        leadSource: 'manual',
        serviceType: 'collision-repair',
        notes: '',
        estimatedValue: ''
      });
      fetchLeads();
    } catch (error) {
      console.error('Error adding lead:', error);
    }
  };

  const handleStatusChange = async (leadId, newStatus) => {
    try {
      await axios.put(`/leads/${leadId}`, { status: newStatus });
      fetchLeads();
    } catch (error) {
      console.error('Error updating lead status:', error);
    }
  };

  if (loading) {
    return <div className="loading">Loading leads...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Leads</h1>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn btn-primary"
        >
          {showAddForm ? 'Cancel' : 'Add Lead'}
        </button>
      </div>

      {showAddForm && (
        <div className="card">
          <h2>Add New Lead</h2>
          <form onSubmit={handleAddLead}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  className="form-control"
                  value={newLead.name}
                  onChange={(e) => setNewLead({...newLead, name: e.target.value})}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Phone *</label>
                <input
                  type="tel"
                  className="form-control"
                  value={newLead.phone}
                  onChange={(e) => setNewLead({...newLead, phone: e.target.value})}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  className="form-control"
                  value={newLead.email}
                  onChange={(e) => setNewLead({...newLead, email: e.target.value})}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Lead Source</label>
                <select
                  className="form-control"
                  value={newLead.leadSource}
                  onChange={(e) => setNewLead({...newLead, leadSource: e.target.value})}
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
                  value={newLead.serviceType}
                  onChange={(e) => setNewLead({...newLead, serviceType: e.target.value})}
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
                <label>Estimated Value</label>
                <input
                  type="number"
                  className="form-control"
                  value={newLead.estimatedValue}
                  onChange={(e) => setNewLead({...newLead, estimatedValue: e.target.value})}
                  min="0"
                />
              </div>
            </div>
            
            <div className="form-group">
              <label>Notes</label>
              <textarea
                className="form-control"
                rows="3"
                value={newLead.notes}
                onChange={(e) => setNewLead({...newLead, notes: e.target.value})}
              />
            </div>
            
            <button type="submit" className="btn btn-success">
              Add Lead
            </button>
          </form>
        </div>
      )}

      <div className="card">
        <div className="filters">
          <input
            type="text"
            name="search"
            placeholder="Search leads..."
            className="form-control"
            value={filters.search}
            onChange={handleFilterChange}
          />
          
          <select
            name="status"
            className="form-control"
            value={filters.status}
            onChange={handleFilterChange}
          >
            <option value="">All Statuses</option>
            <option value="new">New</option>
            <option value="quote-sent">Quote Sent</option>
            <option value="follow-up">Follow-up</option>
            <option value="booked">Booked</option>
            <option value="closed-won">Closed Won</option>
            <option value="closed-lost">Closed Lost</option>
          </select>
          
          <select
            name="leadSource"
            className="form-control"
            value={filters.leadSource}
            onChange={handleFilterChange}
          >
            <option value="">All Sources</option>
            <option value="website">Website</option>
            <option value="gmb">Google My Business</option>
            <option value="cold-email">Cold Email</option>
            <option value="manual">Manual</option>
            <option value="referral">Referral</option>
            <option value="social-media">Social Media</option>
          </select>
        </div>

        {leads.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Contact</th>
                <th>Source</th>
                <th>Service</th>
                <th>Status</th>
                <th>Value</th>
                <th>Tags</th>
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
                  <td>{lead.leadSource}</td>
                  <td>{lead.serviceType}</td>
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
                  <td>${lead.estimatedValue || 0}</td>
                  <td>
                    {lead.tags.map(tag => (
                      <span key={tag} className="tag">{tag}</span>
                    ))}
                  </td>
                  <td>
                    <Link to={`/leads/${lead._id}`} className="btn btn-primary btn-sm">
                      View
                    </Link>
                  </td>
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

export default Leads;
