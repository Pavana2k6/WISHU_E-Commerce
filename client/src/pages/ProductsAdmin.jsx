import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useDropzone } from 'react-dropzone';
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

const ProductsAdmin = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    category: ''
  });
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  const categories = [
    'Electronics', 'Clothing', 'Books', 'Home & Garden', 
    'Sports', 'Beauty', 'Toys', 'Automotive', 'Other'
  ];

  // Dropzone configuration
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp']
    },
    maxFiles: 5,
    maxSize: 5 * 1024 * 1024, // 5MB
    onDrop: acceptedFiles => {
      setUploadedFiles(prev => [...prev, ...acceptedFiles]);
    }
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem('wishu_token');
      if (!token) {
        setError('No authentication token found');
        navigate('/login');
        return;
      }

      const response = await axios.get('/api/admin/products', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log('Products fetched:', response.data);
      setProducts(response.data.data || []);
    } catch (err) {
      console.error('Fetch products error:', err);
      if (err.response?.status === 401) {
        setError('Authentication failed. Please login again.');
        navigate('/login');
      } else {
        setError('Failed to fetch products: ' + (err.response?.data?.message || err.message));
        toast.error('Failed to fetch products');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);

    try {
      const token = localStorage.getItem('wishu_token');
      if (!token) {
        toast.error('No authentication token found');
        navigate('/login');
        return;
      }

      const url = editingProduct 
        ? `/api/admin/products/${editingProduct._id}`
        : '/api/admin/products';
      
      const method = editingProduct ? 'put' : 'post';
      
      // Create FormData for file upload
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('stock', formData.stock);
      formDataToSend.append('category', formData.category);

      // Add existing images if editing
      if (editingProduct && existingImages.length > 0) {
        formDataToSend.append('existingImages', JSON.stringify(existingImages));
      }

      // Add new files
      uploadedFiles.forEach(file => {
        formDataToSend.append('images', file);
      });
      
      const response = await axios[method](url, formDataToSend, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success(response.data.message);
      setShowModal(false);
      resetForm();
      fetchProducts();
    } catch (err) {
      console.error('Product operation error:', err);
      if (err.response?.status === 401) {
        toast.error('Authentication failed. Please login again.');
        navigate('/login');
      } else {
        toast.error(err.response?.data?.message || 'Operation failed');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price,
      stock: product.stock,
      category: product.category
    });
    setExistingImages(product.images || []);
    setUploadedFiles([]);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    
    try {
      const token = localStorage.getItem('wishu_token');
      if (!token) {
        toast.error('No authentication token found');
        navigate('/login');
        return;
      }

      await axios.delete(`/api/admin/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Product deleted successfully');
      fetchProducts();
    } catch (err) {
      console.error('Delete product error:', err);
      if (err.response?.status === 401) {
        toast.error('Authentication failed. Please login again.');
        navigate('/login');
      } else {
        toast.error('Failed to delete product: ' + (err.response?.data?.message || err.message));
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      stock: '',
      category: ''
    });
    setUploadedFiles([]);
    setExistingImages([]);
    setEditingProduct(null);
  };

  const removeFile = (index) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (index) => {
    setExistingImages(prev => prev.filter((_, i) => i !== index));
  };

  const getStockBadge = (stock) => {
    if (stock <= 0) return <Badge bg="danger">Out of Stock</Badge>;
    if (stock < 10) return <Badge bg="warning">Low Stock</Badge>;
    return <Badge bg="success">In Stock</Badge>;
  };

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Spinner animation="border" variant="primary" />
      </Container>
    );
  }

  return (
    <div className="products-admin bg-light min-vh-100">
      <Container fluid className="py-4">
        {/* Header */}
        <Row className="mb-4">
          <Col>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h1 className="h2 mb-0 text-primary fw-bold">Products Management</h1>
                <p className="text-muted mb-0">Create and manage your product catalog.</p>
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
                  Add New Product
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

        {/* Products Table */}
        <Row>
          <Col>
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-white">
                <h5 className="mb-0">All Products ({products.length})</h5>
              </Card.Header>
              <Card.Body className="p-0">
                <Table responsive striped hover className="mb-0">
                  <thead className="bg-light">
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product._id}>
                        <td>
                          <div className="d-flex align-items-center">
                            {product.images && product.images.length > 0 && (
                              <img 
                                src={product.images[0]} 
                                alt={product.name}
                                className="me-3"
                                style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: 8 }}
                              />
                            )}
                            <div>
                              <strong>{product.name}</strong>
                              <br />
                              <small className="text-muted">
                                {product.description?.substring(0, 50)}...
                              </small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <Badge bg="info">{product.category}</Badge>
                        </td>
                        <td>
                          <strong className="text-success">₹{product.price.toLocaleString('en-IN')}</strong>
                        </td>
                        <td>
                          <span className="fw-bold">{product.stock}</span>
                        </td>
                        <td>{getStockBadge(product.stock)}</td>
                        <td>
                          <Button 
                            size="sm" 
                            variant="outline-primary" 
                            onClick={() => handleEdit(product)}
                            className="me-2"
                          >
                            Edit
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline-danger" 
                            onClick={() => handleDelete(product._id)}
                          >
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                {products.length === 0 && (
                  <div className="text-center py-4">
                    <p className="text-muted">No products found. Create your first product!</p>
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
            {editingProduct ? 'Edit Product' : 'Add New Product'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Product Name *</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter product name"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category *</Form.Label>
                  <Form.Select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Enter product description"
              />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Price *</Form.Label>
                  <Form.Control
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Stock *</Form.Label>
                  <Form.Control
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleInputChange}
                    required
                    min="0"
                    placeholder="0"
                  />
                </Form.Group>
              </Col>
            </Row>

            {/* Existing Images Display */}
            {existingImages.length > 0 && (
              <Form.Group className="mb-3">
                <Form.Label>Existing Images</Form.Label>
                <div className="d-flex flex-wrap gap-2 mb-2">
                  {existingImages.map((image, index) => (
                    <div key={index} className="position-relative">
                      <img 
                        src={image} 
                        alt={`Existing ${index + 1}`}
                        style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8 }}
                      />
                      <Button
                        size="sm"
                        variant="danger"
                        className="position-absolute top-0 end-0"
                        style={{ width: 20, height: 20, fontSize: '10px', padding: 0 }}
                        onClick={() => removeExistingImage(index)}
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>
              </Form.Group>
            )}

            {/* File Upload */}
            <Form.Group className="mb-3">
              <Form.Label>Product Images</Form.Label>
              <div 
                {...getRootProps()} 
                className={`border-2 border-dashed rounded p-4 text-center ${isDragActive ? 'border-primary bg-light' : 'border-secondary'}`}
                style={{ cursor: 'pointer' }}
              >
                <input {...getInputProps()} />
                <i className="fas fa-cloud-upload-alt fs-1 text-muted mb-2"></i>
                <p className="mb-1">
                  {isDragActive ? 'Drop the files here...' : 'Drag & drop images here, or click to select'}
                </p>
                <small className="text-muted">
                  Maximum 5 images, 5MB each. Supported: JPG, PNG, GIF, WebP
                </small>
              </div>
            </Form.Group>

            {/* Uploaded Files Preview */}
            {uploadedFiles.length > 0 && (
              <Form.Group className="mb-3">
                <Form.Label>Selected Images</Form.Label>
                <div className="d-flex flex-wrap gap-2">
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className="position-relative">
                      <img 
                        src={URL.createObjectURL(file)} 
                        alt={`Preview ${index + 1}`}
                        style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8 }}
                      />
                      <Button
                        size="sm"
                        variant="danger"
                        className="position-absolute top-0 end-0"
                        style={{ width: 20, height: 20, fontSize: '10px', padding: 0 }}
                        onClick={() => removeFile(index)}
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>
              </Form.Group>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={uploading}>
              {uploading ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  {editingProduct ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                editingProduct ? 'Update Product' : 'Create Product'
              )}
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
        .products-admin {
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
        .border-dashed {
          border-style: dashed !important;
        }
      `}</style>
    </div>
  );
};

export default ProductsAdmin; 