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

const OrdersAdmin = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('wishu_token');
      if (!token) {
        setError('No authentication token found');
        navigate('/admin/login');
        return;
      }

      const response = await axios.get('/api/orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log('Orders fetched:', response.data);
      setOrders(response.data.orders || []);
    } catch (err) {
      console.error('Fetch orders error:', err);
      if (err.response?.status === 401) {
        setError('Authentication failed. Please login again.');
        navigate('/admin/login');
      } else {
        setError('Failed to fetch orders: ' + (err.response?.data?.error || err.message));
        toast.error('Failed to fetch orders');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      const token = localStorage.getItem('wishu_token');
      await axios.put(`/api/orders/${orderId}/status`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Order status updated successfully');
      fetchOrders();
    } catch (err) {
      console.error('Status update error:', err);
      toast.error('Failed to update order status: ' + (err.response?.data?.error || err.message));
    }
  };

  const getStatusBadge = (status) => {
    const statusColors = {
      'Pending': 'warning',
      'Processing': 'info',
      'Shipped': 'primary',
      'Delivered': 'success',
      'Cancelled': 'danger'
    };
    return <Badge bg={statusColors[status] || 'secondary'}>{status}</Badge>;
  };

  const getPaymentStatusBadge = (paymentStatus) => {
    if (!paymentStatus) return <Badge bg="secondary">Not Specified</Badge>;
    return paymentStatus === 'Paid' ? 
      <Badge bg="success">Paid</Badge> : 
      <Badge bg="warning">Pending</Badge>;
  };

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Spinner animation="border" variant="primary" />
      </Container>
    );
  }

  return (
    <div className="orders-admin bg-light min-vh-100">
      <Container fluid className="py-4">
        {/* Header */}
        <Row className="mb-4">
          <Col>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h1 className="h2 mb-0 text-primary fw-bold">Orders Management</h1>
                <p className="text-muted mb-0">View and manage customer orders.</p>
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

        {/* Orders Table */}
        <Row>
          <Col>
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-white">
                <h5 className="mb-0">All Orders ({orders.length})</h5>
              </Card.Header>
              <Card.Body className="p-0">
                <Table responsive striped hover className="mb-0">
                  <thead className="bg-light">
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Items</th>
                      <th>Total Amount</th>
                      <th>Payment Status</th>
                      <th>Order Status</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order._id}>
                        <td>
                          <code className="bg-light px-2 py-1 rounded">
                            {order.orderNumber || order._id.slice(-8).toUpperCase()}
                          </code>
                        </td>
                        <td>
                          <div>
                            <strong>{order.user?.name || 'N/A'}</strong>
                            <br />
                            <small className="text-muted">{order.user?.email || 'N/A'}</small>
                          </div>
                        </td>
                        <td>
                          <div>
                            <strong>{order.items?.length || 0} items</strong>
                            <br />
                            <small className="text-muted">
                              {order.items?.slice(0, 2).map(item => item.product?.name || item.name).join(', ')}
                              {order.items?.length > 2 && '...'}
                            </small>
                          </div>
                        </td>
                        <td>
                          <strong className="text-success">₹{order.total?.toLocaleString('en-IN') || '0'}</strong>
                        </td>
                        <td>{getPaymentStatusBadge(order.paymentStatus)}</td>
                        <td>
                          <Form.Select
                            size="sm"
                            value={order.orderStatus || 'Pending'}
                            onChange={(e) => handleStatusChange(order._id, e.target.value)}
                            style={{ minWidth: 120 }}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </Form.Select>
                        </td>
                        <td>
                          <div>
                            <strong>{new Date(order.createdAt).toLocaleDateString()}</strong>
                            <br />
                            <small className="text-muted">
                              {new Date(order.createdAt).toLocaleTimeString()}
                            </small>
                          </div>
                        </td>
                        <td>
                          <Button 
                            size="sm" 
                            variant="outline-info"
                            onClick={() => {
                              // View order details - can be expanded later
                              toast.info('Order details view coming soon!');
                            }}
                          >
                            View Details
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                {orders.length === 0 && (
                  <div className="text-center py-4">
                    <p className="text-muted">No orders found.</p>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Order Statistics */}
        <Row className="mt-4">
          <Col lg={3} md={6} className="mb-3">
            <Card className="border-0 shadow-sm text-center">
              <Card.Body>
                <h4 className="text-primary mb-1">
                  {orders.filter(o => o.status === 'Pending').length}
                </h4>
                <p className="text-muted mb-0">Pending Orders</p>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <Card className="border-0 shadow-sm text-center">
              <Card.Body>
                <h4 className="text-info mb-1">
                  {orders.filter(o => o.status === 'Processing').length}
                </h4>
                <p className="text-muted mb-0">Processing</p>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <Card className="border-0 shadow-sm text-center">
              <Card.Body>
                <h4 className="text-primary mb-1">
                  {orders.filter(o => o.status === 'Shipped').length}
                </h4>
                <p className="text-muted mb-0">Shipped</p>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <Card className="border-0 shadow-sm text-center">
              <Card.Body>
                <h4 className="text-success mb-1">
                  {orders.filter(o => o.status === 'Delivered').length}
                </h4>
                <p className="text-muted mb-0">Delivered</p>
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
        .orders-admin {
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
        .form-select {
          border-radius: 6px;
          border: 1px solid #ced4da;
        }
        .form-select:focus {
          border-color: #007bff;
          box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
        }
      `}</style>
    </div>
  );
};

export default OrdersAdmin; 