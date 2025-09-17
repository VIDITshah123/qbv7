import React, { useState } from 'react';
import { Form, Button, Container, Card } from 'react-bootstrap';
import { FaSave } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

const FeatureToggleCreate = () => {
  const { authToken } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    feature_name: '',
    description: '',
    enabled: false
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('/api/feature-toggles', form, { 
        headers: { Authorization: `Bearer ${authToken}` } 
      });
      // Ideally, show a success toast message here
      navigate('/roles/feature-toggles');
    } catch (error) {
      console.error('Failed to create feature toggle', error);
      // Ideally, show an error toast message here
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <Card>
        <Card.Header as="h4">Create Feature Toggle</Card.Header>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Feature Name</Form.Label>
              <Form.Control 
                type="text" 
                name="feature_name"
                value={form.feature_name} 
                onChange={e => setForm(f => ({ ...f, feature_name: e.target.value }))} 
                required 
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={3} 
                name="feature_description"
                value={form.description} 
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))} 
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Check 
                type="switch" 
                label="Enabled"
                checked={form.enabled} 
                onChange={e => setForm(f => ({ ...f, enabled: e.target.checked }))} 
              />
            </Form.Group>
            <Button type="submit" variant="primary" disabled={loading}>
              <FaSave className="me-1" /> {loading ? 'Saving...' : 'Save'}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default FeatureToggleCreate;
