import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Container, Row, Col, Card, Button, Spinner, Alert } from 'react-bootstrap';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    totalRevenue: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem('wishu_token');
      if (!token) {
        setError('No authentication token found');
        navigate('/login');
        return;
      }

      const response = await axios.get('/api/admin/dashboard/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data.data.stats);
    } catch (err) {
      console.error('Dashboard stats error:', err);
      if (err.response?.status === 401) {
        setError('Authentication failed. Please login again.');
        navigate('/login');
      } else {
        setError('Failed to fetch dashboard statistics');
        toast.error('Failed to fetch dashboard statistics');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('wishu_token');
      await axios.post('/api/admin/logout', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      localStorage.removeItem('wishu_token');
      navigate('/login');
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      // Even if logout fails, clear token and redirect
      localStorage.removeItem('wishu_token');
      navigate('/login');
      toast.success('Logged out successfully');
    }
  };

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Spinner animation="border" variant="primary" />
      </Container>
    );
  }

  return (
    <div className="admin-dashboard bg-light min-vh-100">
      <Container fluid className="py-4">
        {/* Header */}
        <Row className="mb-4">
          <Col>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h1 className="h2 mb-0 text-primary fw-bold">WISHU Admin Dashboard</h1>
                <p className="text-muted mb-0">Welcome back! Here's what's happening with your store.</p>
              </div>
              <Button 
                variant="outline-danger" 
                onClick={handleLogout}
                className="px-4"
              >
                Logout
              </Button>
            </div>
          </Col>
        </Row>

        {/* Stats Cards */}
        <Row className="mb-4">
          <Col lg={3} md={6} className="mb-3">
            <Card className="h-100 border-0 shadow-sm">
              <Card.Body className="text-center">
                <div className="d-flex align-items-center justify-content-center mb-2">
                  <i className="fas fa-box text-primary fs-1"></i>
                </div>
                <h3 className="h4 mb-1 text-primary">{stats.totalProducts}</h3>
                <p className="text-muted mb-0">Total Products</p>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <Card className="h-100 border-0 shadow-sm">
              <Card.Body className="text-center">
                <div className="d-flex align-items-center justify-content-center mb-2">
                  <i className="fas fa-shopping-cart text-success fs-1"></i>
                </div>
                <h3 className="h4 mb-1 text-success">{stats.totalOrders}</h3>
                <p className="text-muted mb-0">Total Orders</p>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <Card className="h-100 border-0 shadow-sm">
              <Card.Body className="text-center">
                <div className="d-flex align-items-center justify-content-center mb-2">
                  <i className="fas fa-users text-info fs-1"></i>
                </div>
                <h3 className="h4 mb-1 text-info">{stats.totalUsers}</h3>
                <p className="text-muted mb-0">Total Users</p>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <Card className="h-100 border-0 shadow-sm">
              <Card.Body className="text-center">
                <div className="d-flex align-items-center justify-content-center mb-2">
                  <i className="fas fa-dollar-sign text-warning fs-1"></i>
                </div>
                <h3 className="h4 mb-1 text-warning">${stats.totalRevenue?.toFixed(2) || '0.00'}</h3>
                <p className="text-muted mb-0">Total Revenue</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Quick Actions */}
        <Row className="mb-4">
          <Col>
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-primary text-white">
                <h5 className="mb-0">Quick Actions</h5>
              </Card.Header>
              <Card.Body>
                <Row>
                  <Col md={3} className="mb-3">
                    <Button 
                      variant="outline-primary" 
                      className="w-100 py-3"
                      onClick={() => navigate('/admin/products')}
                    >
                      <i className="fas fa-box me-2"></i>
                      Manage Products
                    </Button>
                  </Col>
                  <Col md={3} className="mb-3">
                    <Button 
                      variant="outline-success" 
                      className="w-100 py-3"
                      onClick={() => navigate('/admin/orders')}
                    >
                      <i className="fas fa-shopping-cart me-2"></i>
                      Manage Orders
                    </Button>
                  </Col>
                  <Col md={3} className="mb-3">
                    <Button 
                      variant="outline-info" 
                      className="w-100 py-3"
                      onClick={() => navigate('/admin/users')}
                    >
                      <i className="fas fa-users me-2"></i>
                      Manage Users
                    </Button>
                  </Col>
                  <Col md={3} className="mb-3">
                    <Button 
                      variant="outline-warning" 
                      className="w-100 py-3"
                      onClick={() => navigate('/admin/offers')}
                    >
                      <i className="fas fa-tag me-2"></i>
                      Manage Offers
                    </Button>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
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

        {/* Recent Activity */}
        <Row>
          <Col lg={6} className="mb-4">
            <Card className="border-0 shadow-sm h-100">
              <Card.Header className="bg-light">
                <h6 className="mb-0">Recent Orders</h6>
              </Card.Header>
              <Card.Body>
                <p className="text-muted">View and manage recent orders</p>
                <Button 
                  variant="primary" 
                  size="sm"
                  onClick={() => navigate('/admin/orders')}
                >
                  View All Orders
                </Button>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={6} className="mb-4">
            <Card className="border-0 shadow-sm h-100">
              <Card.Header className="bg-light">
                <h6 className="mb-0">Low Stock Products</h6>
              </Card.Header>
              <Card.Body>
                <p className="text-muted">Monitor products with low inventory</p>
                <Button 
                  variant="warning" 
                  size="sm"
                  onClick={() => navigate('/admin/products')}
                >
                  Manage Products
                </Button>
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
        .admin-dashboard {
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
        .text-info {
          color: #17a2b8 !important;
        }
        .text-warning {
          color: #fbb034 !important;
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
      `}</style>
    </div>
  );
};

export default AdminDashboard; 