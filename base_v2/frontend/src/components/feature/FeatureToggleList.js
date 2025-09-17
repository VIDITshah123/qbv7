import React, { useEffect, useState } from 'react';
import { Table, Button, Form } from 'react-bootstrap';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import { Link } from 'react-router-dom';
import axios from 'axios';

const FeatureToggleList = () => {
  const { hasRole, authToken } = useAuth();
  const [toggles, setToggles] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchToggles = async () => {
    setLoading(true);
    const res = await axios.get('/api/feature-toggles', { headers: { Authorization: `Bearer ${authToken}` } });
    setToggles(res.data);
    setLoading(false);
  };

  useEffect(() => { if (hasRole(['admin', 'full_access'])) fetchToggles(); }, [authToken]);




  const handleDelete = async (id) => {
    if (!window.confirm('Delete this feature toggle?')) return;
    setLoading(true);
    await axios.delete(`/api/feature-toggles/${id}`, { headers: { Authorization: `Bearer ${authToken}` } });
    fetchToggles();
    setLoading(false);
  };

  if (!hasRole(['admin', 'full_access'])) return <div className="text-danger">Access Denied</div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Feature Toggles</h2>
        <Link to="/roles/feature-toggles/create" className="btn btn-primary">
          <FaPlus className="me-1" /> Add Toggle
        </Link>
      </div>
      <Table bordered hover responsive>
        <thead>
          <tr>
            <th>Name</th>
            <th>Description</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {toggles.map(toggle => (
            <tr key={toggle.id}>
              <td>{toggle.feature_name}</td>
              <td>{toggle.description}</td>
              <td>
                <Form.Check type="switch" checked={!!toggle.enabled} disabled readOnly label={toggle.enabled ? 'Enabled' : 'Disabled'} />
              </td>
              <td>
                <Button size="sm" variant="outline-primary" onClick={() => openModal(toggle)} className="me-2"><FaEdit /></Button>
                <Button size="sm" variant="outline-danger" onClick={() => handleDelete(toggle.id)}><FaTrash /></Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

    </div>
  );
};

export default FeatureToggleList;
