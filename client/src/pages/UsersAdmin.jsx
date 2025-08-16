import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Container, 
  Row, 
  Col, 
  Card, 
  Button, 
  Table, 
  Form, 
  Spinner, 
  Alert,
  Badge
} from 'react-bootstrap';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const UsersAdmin = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('wishu_admin_token');
      const response = await axios.get('/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });
      setUsers(response.data.data);
    } catch (err) {
      setError('Failed to fetch users');
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    
    try {
      const token = localStorage.getItem('wishu_admin_token');
      await axios.delete(`/api/admin/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });
      toast.success('User deleted successfully');
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleToggleAdmin = async (user) => {
    const action = user.isAdmin ? 'remove admin privileges from' : 'make';
    if (!window.confirm(`Are you sure you want to ${action} ${user.name}?`)) return;
    
    try {
      const token = localStorage.getItem('wishu_admin_token');
      await axios.put(`/api/admin/users/${user._id}/role`, { isAdmin: !user.isAdmin }, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });
      toast.success(`User role updated successfully. ${user.name} is now ${!user.isAdmin ? 'an admin' : 'a regular user'}`);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user role');
    }
  };

  const getRoleBadge = (isAdmin) => {
    return isAdmin ? 
      <Badge bg="danger">Admin</Badge> : 
      <Badge bg="secondary">User</Badge>;
  };

  const getAccountTypeBadge = (user) => {
    if (user.googleId) return <Badge bg="info">Google</Badge>;
    return <Badge bg="primary">Email</Badge>;
  };

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Spinner animation="border" variant="primary" />
      </Container>
    );
  }

  return (
    <div className="users-admin bg-light min-vh-100">
      <Container fluid className="py-4">
        {/* Header */}
        <Row className="mb-4">
          <Col>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h1 className="h2 mb-0 text-primary fw-bold">Users Management</h1>
                <p className="text-muted mb-0">Manage user accounts and permissions.</p>
              </div>
              <Button 
                variant="outline-secondary" 
                onClick={() => navigate('/admin/dashboard')}
              >
                Back to Dashboard
              </Button>
            </div>
          </Col>
        </Row>

        {/* Error Display */}
        {error && (
          <Row className="mb-4">
            <Col>
              <Alert variant="danger" dismissible onClose={() => setError('')}>
                {error}
              </Alert>
            </Col>
          </Row>
        )}

        {/* Users Table */}
        <Row>
          <Col>
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-white">
                <h5 className="mb-0">All Users ({users.length})</h5>
              </Card.Header>
              <Card.Body className="p-0">
                <Table responsive striped hover className="mb-0">
                  <thead className="bg-light">
                    <tr>
                      <th>User</th>
                      <th>Email</th>
                      <th>Account Type</th>
                      <th>Role</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user._id}>
                        <td>
                          <div className="d-flex align-items-center">
                            {user.avatar && (
                              <img 
                                src={user.avatar} 
                                alt={user.name}
                                className="me-3"
                                style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: '50%' }}
                              />
                            )}
                            <div>
                              <strong>{user.name}</strong>
                              <br />
                              <small className="text-muted">ID: {user._id.slice(-8)}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div>
                            <strong>{user.email}</strong>
                            <br />
                            <small className="text-muted">
                              {user.googleId ? 'Google Account' : 'Email Account'}
                            </small>
                          </div>
                        </td>
                        <td>{getAccountTypeBadge(user)}</td>
                        <td>{getRoleBadge(user.isAdmin)}</td>
                        <td>
                          <div>
                            <strong>{new Date(user.createdAt).toLocaleDateString()}</strong>
                            <br />
                            <small className="text-muted">
                              {new Date(user.createdAt).toLocaleTimeString()}
                            </small>
                          </div>
                        </td>
                        <td>
                          <div className="d-flex gap-2">
                            <Button 
                              size="sm" 
                              variant={user.isAdmin ? "outline-warning" : "outline-success"}
                              onClick={() => handleToggleAdmin(user)}
                            >
                              {user.isAdmin ? 'Remove Admin' : 'Make Admin'}
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline-danger"
                              onClick={() => handleDelete(user._id)}
                            >
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                {users.length === 0 && (
                  <div className="text-center py-4">
                    <p className="text-muted">No users found.</p>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* User Statistics */}
        <Row className="mt-4">
          <Col lg={3} md={6} className="mb-3">
            <Card className="border-0 shadow-sm text-center">
              <Card.Body>
                <h4 className="text-primary mb-1">{users.length}</h4>
                <p className="text-muted mb-0">Total Users</p>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <Card className="border-0 shadow-sm text-center">
              <Card.Body>
                <h4 className="text-danger mb-1">
                  {users.filter(u => u.isAdmin).length}
                </h4>
                <p className="text-muted mb-0">Admin Users</p>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <Card className="border-0 shadow-sm text-center">
              <Card.Body>
                <h4 className="text-secondary mb-1">
                  {users.filter(u => !u.isAdmin).length}
                </h4>
                <p className="text-muted mb-0">Regular Users</p>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <Card className="border-0 shadow-sm text-center">
              <Card.Body>
                <h4 className="text-info mb-1">
                  {users.filter(u => u.googleId).length}
                </h4>
                <p className="text-muted mb-0">Google Users</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Toast Container */}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />

      {/* Custom Styles */}
      <style>{`
        .users-admin {
          background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
        }
        .card {
          transition: transform 0.2s ease-in-out;
        }
        .card:hover {
          transform: translateY(-2px);
        }
        .btn {
          transition: all 0.2s ease-in-out;
        }
        .btn:hover {
          transform: translateY(-1px);
        }
        .text-primary {
          color: #007bff !important;
        }
        .text-success {
          color: #28a745 !important;
        }
        .bg-primary {
          background-color: #007bff !important;
        }
        .border-primary {
          border-color: #007bff !important;
        }
        .btn-outline-primary {
          color: #007bff;
          border-color: #007bff;
        }
        .btn-outline-primary:hover {
          background-color: #007bff;
          border-color: #007bff;
        }
        .table th {
          border-top: none;
          font-weight: 600;
          color: #495057;
        }
        .table td {
          vertical-align: middle;
        }
        .badge {
          font-size: 0.75em;
        }
      `}</style>
    </div>
  );
};

export default UsersAdmin; 