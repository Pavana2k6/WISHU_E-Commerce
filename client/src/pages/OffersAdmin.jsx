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
  Modal, 
  Form, 
  Spinner, 
  Alert,
  Badge
} from 'react-bootstrap';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const OffersAdmin = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'percentage',
    value: '',
    minPurchaseAmount: '',
    maxDiscountAmount: '',
    code: '',
    startDate: '',
    endDate: '',
    usageLimit: 1000,
    applicableCategories: [],
    isFirstTimeUserOnly: false,
    isNewUserOnly: false
  });
  const navigate = useNavigate();

  const offerTypes = [
    { value: 'percentage', label: 'Percentage Discount' },
    { value: 'fixed', label: 'Fixed Amount Discount' },
    { value: 'buy_one_get_one', label: 'Buy One Get One' },
    { value: 'free_shipping', label: 'Free Shipping' }
  ];

  const categories = [
    'Electronics', 'Clothing', 'Books', 'Home & Garden', 
    'Sports', 'Beauty', 'Toys', 'Automotive', 'Other'
  ];

  useEffect(() => {
    fetchOffers();
  }, []);

  const fetchOffers = async () => {
    try {
      const token = localStorage.getItem('wishu_admin_token');
      const response = await axios.get('/api/admin/offers', {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });
      setOffers(response.data.data);
    } catch (err) {
      setError('Failed to fetch offers');
      toast.error('Failed to fetch offers');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (name === 'applicableCategories') {
      const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
      setFormData(prev => ({ ...prev, [name]: selectedOptions }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('wishu_admin_token');
      const url = editingOffer 
        ? `/api/admin/offers/${editingOffer._id}`
        : '/api/admin/offers';
      
      const method = editingOffer ? 'put' : 'post';
      
      const response = await axios[method](url, formData, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });

      toast.success(response.data.message);
      setShowModal(false);
      resetForm();
      fetchOffers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (offer) => {
    setEditingOffer(offer);
    setFormData({
      name: offer.name,
      description: offer.description,
      type: offer.type,
      value: offer.value,
      minPurchaseAmount: offer.minPurchaseAmount || '',
      maxDiscountAmount: offer.maxDiscountAmount || '',
      code: offer.code,
      startDate: new Date(offer.startDate).toISOString().split('T')[0],
      endDate: new Date(offer.endDate).toISOString().split('T')[0],
      usageLimit: offer.usageLimit,
      applicableCategories: offer.applicableCategories || [],
      isFirstTimeUserOnly: offer.isFirstTimeUserOnly || false,
      isNewUserOnly: offer.isNewUserOnly || false
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this offer?')) return;
    
    try {
      const token = localStorage.getItem('wishu_admin_token');
      await axios.delete(`/api/admin/offers/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });
      toast.success('Offer deleted successfully');
      fetchOffers();
    } catch (err) {
      toast.error('Failed to delete offer');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      type: 'percentage',
      value: '',
      minPurchaseAmount: '',
      maxDiscountAmount: '',
      code: '',
      startDate: '',
      endDate: '',
      usageLimit: 1000,
      applicableCategories: [],
      isFirstTimeUserOnly: false,
      isNewUserOnly: false
    });
    setEditingOffer(null);
  };

  const getStatusBadge = (offer) => {
    const now = new Date();
    const startDate = new Date(offer.startDate);
    const endDate = new Date(offer.endDate);
    
    if (!offer.isActive) return <Badge bg="secondary">Inactive</Badge>;
    if (now < startDate) return <Badge bg="info">Upcoming</Badge>;
    if (now > endDate) return <Badge bg="danger">Expired</Badge>;
    if (offer.usedCount >= offer.usageLimit) return <Badge bg="warning">Limit Reached</Badge>;
    return <Badge bg="success">Active</Badge>;
  };

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Spinner animation="border" variant="primary" />
      </Container>
    );
  }

  return (
    <div className="offers-admin bg-light min-vh-100">
      <Container fluid className="py-4">
        {/* Header */}
        <Row className="mb-4">
          <Col>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h1 className="h2 mb-0 text-primary fw-bold">Offers Management</h1>
                <p className="text-muted mb-0">Create and manage promotional offers for your store.</p>
              </div>
              <div>
                <Button 
                  variant="outline-secondary" 
                  onClick={() => navigate('/admin/dashboard')}
                  className="me-2"
                >
                  Back to Dashboard
                </Button>
                <Button 
                  variant="primary" 
                  onClick={() => {
                    resetForm();
                    setShowModal(true);
                  }}
                >
                  <i className="fas fa-plus me-2"></i>
                  Add New Offer
                </Button>
              </div>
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

        {/* Offers Table */}
        <Row>
          <Col>
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-white">
                <h5 className="mb-0">All Offers</h5>
              </Card.Header>
              <Card.Body className="p-0">
                <Table responsive striped hover className="mb-0">
                  <thead className="bg-light">
                    <tr>
                      <th>Name</th>
                      <th>Code</th>
                      <th>Type</th>
                      <th>Value</th>
                      <th>Status</th>
                      <th>Usage</th>
                      <th>Valid Until</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {offers.map((offer) => (
                      <tr key={offer._id}>
                        <td>
                          <div>
                            <strong>{offer.name}</strong>
                            <br />
                            <small className="text-muted">{offer.description}</small>
                          </div>
                        </td>
                        <td>
                          <code className="bg-light px-2 py-1 rounded">{offer.code}</code>
                        </td>
                        <td>
                          <Badge bg="info">
                            {offerTypes.find(t => t.value === offer.type)?.label || offer.type}
                          </Badge>
                        </td>
                        <td>
                          {offer.type === 'percentage' ? `${offer.value}%` : `$${offer.value}`}
                        </td>
                        <td>{getStatusBadge(offer)}</td>
                        <td>
                          {offer.usedCount} / {offer.usageLimit}
                        </td>
                        <td>
                          {new Date(offer.endDate).toLocaleDateString()}
                        </td>
                        <td>
                          <Button 
                            size="sm" 
                            variant="outline-primary" 
                            onClick={() => handleEdit(offer)}
                            className="me-2"
                          >
                            Edit
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline-danger" 
                            onClick={() => handleDelete(offer._id)}
                          >
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                {offers.length === 0 && (
                  <div className="text-center py-4">
                    <p className="text-muted">No offers found. Create your first offer!</p>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Add/Edit Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingOffer ? 'Edit Offer' : 'Add New Offer'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Offer Name *</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Offer Code *</Form.Label>
                  <Form.Control
                    type="text"
                    name="code"
                    value={formData.code}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g., SAVE20"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Description *</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
              />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Offer Type *</Form.Label>
                  <Form.Select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    required
                  >
                    {offerTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Value *</Form.Label>
                  <Form.Control
                    type="number"
                    name="value"
                    value={formData.value}
                    onChange={handleInputChange}
                    required
                    min="0"
                    step="0.01"
                    placeholder={formData.type === 'percentage' ? '20' : '10.00'}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Start Date *</Form.Label>
                  <Form.Control
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>End Date *</Form.Label>
                  <Form.Control
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Minimum Purchase Amount</Form.Label>
                  <Form.Control
                    type="number"
                    name="minPurchaseAmount"
                    value={formData.minPurchaseAmount}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Maximum Discount Amount</Form.Label>
                  <Form.Control
                    type="number"
                    name="maxDiscountAmount"
                    value={formData.maxDiscountAmount}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    placeholder="No limit"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Usage Limit</Form.Label>
              <Form.Control
                type="number"
                name="usageLimit"
                value={formData.usageLimit}
                onChange={handleInputChange}
                min="1"
                placeholder="1000"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Applicable Categories</Form.Label>
              <Form.Select
                multiple
                name="applicableCategories"
                value={formData.applicableCategories}
                onChange={handleInputChange}
              >
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </Form.Select>
              <Form.Text className="text-muted">
                Leave empty to apply to all categories
              </Form.Text>
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Check
                  type="checkbox"
                  name="isFirstTimeUserOnly"
                  checked={formData.isFirstTimeUserOnly}
                  onChange={handleInputChange}
                  label="First-time users only"
                />
              </Col>
              <Col md={6}>
                <Form.Check
                  type="checkbox"
                  name="isNewUserOnly"
                  checked={formData.isNewUserOnly}
                  onChange={handleInputChange}
                  label="New users only"
                />
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {editingOffer ? 'Update Offer' : 'Create Offer'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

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
        .offers-admin {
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

export default OffersAdmin; 