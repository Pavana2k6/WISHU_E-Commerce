import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

const OrderSummary = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);
  const navigate = useNavigate();

  const showSessionExpired = () => {
    alert('Session expired, please login again.');
    navigate('/login');
  };

  const fetchOrder = async () => {
    const token = localStorage.getItem('wishu_token');
    if (!token) {
      showSessionExpired();
      return;
    }
    try {
      const res = await axios.get(`/api/orders/${orderId}`, { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      setOrder(res.data.order);
    } catch (err) {
      if (err.response && err.response.status === 401) showSessionExpired();
      else if (err.response && err.response.status === 404) {
        alert('Order not found');
        navigate('/orders');
      } else {
        alert('Error fetching order details');
        navigate('/orders');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  const downloadInvoice = async () => {
    const token = localStorage.getItem('wishu_token');
    if (!token) {
      showSessionExpired();
      return;
    }

    setDownloadingInvoice(true);
    try {
      const response = await axios.get(`/api/orders/${orderId}/invoice`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `WISHU-Invoice-${order.orderNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      if (err.response && err.response.status === 401) showSessionExpired();
      else alert('Error downloading invoice');
    } finally {
      setDownloadingInvoice(false);
    }
  };

  const getImageSrc = (product) => {
    if (product.images && product.images.length > 0) {
      const imagePath = product.images[0];
      if (imagePath.startsWith('/src/assets/')) {
        const fileName = imagePath.split('/').pop();
        try {
          return new URL(`../assets/${fileName}`, import.meta.url).href;
        } catch (error) {
          return '/placeholder-image.jpg';
        }
      }
      return imagePath;
    }
    return '/placeholder-image.jpg';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'warning';
      case 'Confirmed': return 'info';
      case 'Shipped': return 'primary';
      case 'Delivered': return 'success';
      case 'Cancelled': return 'danger';
      default: return 'secondary';
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'Paid': return 'success';
      case 'Unpaid': return 'warning';
      case 'Failed': return 'danger';
      default: return 'secondary';
    }
  };

  if (loading) {
    return (
      <div className="min-vh-100 bg-light d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 text-muted">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-vh-100 bg-light d-flex align-items-center justify-content-center">
        <div className="text-center">
          <i className="bi bi-exclamation-triangle" style={{ fontSize: '4rem', color: '#dc3545' }}></i>
          <h2 className="text-muted mt-3">Order not found</h2>
          <p className="text-muted mb-4">The order you're looking for doesn't exist.</p>
          <Link to="/orders" className="btn btn-primary">
            <i className="bi bi-arrow-left me-2"></i>
            View All Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="order-summary-page min-vh-100 bg-light">
      <style dangerouslySetInnerHTML={{
        __html: `
          @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
          
          * {
            font-family: 'Poppins', sans-serif;
          }
          
          .order-summary-page {
            padding-top: 2rem;
            padding-bottom: 3rem;
          }
          
          .order-header {
            background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
            color: white;
            padding: 2rem 0;
            margin-bottom: 2rem;
          }
          
          .order-card {
            background: white;
            border-radius: 15px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
            border: none;
            margin-bottom: 2rem;
          }
          
          .order-item {
            display: flex;
            align-items: center;
            padding: 1rem 0;
            border-bottom: 1px solid #e9ecef;
          }
          
          .order-item:last-child {
            border-bottom: none;
          }
          
          .item-image {
            width: 80px;
            height: 80px;
            object-fit: cover;
            border-radius: 10px;
            margin-right: 1rem;
          }
          
          .download-invoice-btn {
            background: linear-gradient(45deg, #0d8bff, #0056b3);
            border: none;
            color: white;
            padding: 0.75rem 1.5rem;
            border-radius: 25px;
            font-weight: 500;
            transition: all 0.3s ease;
          }
          
          .download-invoice-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 15px rgba(13, 139, 255, 0.4);
            color: white;
          }
          
          .status-badge {
            padding: 0.5rem 1rem;
            border-radius: 20px;
            font-weight: 500;
            font-size: 0.9rem;
          }
          
          .shipping-info {
            background: #f8f9fa;
            border-radius: 10px;
            padding: 1.5rem;
          }
          
          .order-number {
            background: linear-gradient(45deg, #fbb034, #ff6b35);
            color: white;
            padding: 0.5rem 1rem;
            border-radius: 20px;
            font-weight: 600;
            font-size: 1.1rem;
          }
          
          @media (max-width: 768px) {
            .order-item {
              flex-direction: column;
              text-align: center;
            }
            
            .item-image {
              margin-right: 0;
              margin-bottom: 1rem;
            }
          }
        `
      }} />

      {/* Header */}
      <div className="order-header">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-8">
              <h1 className="mb-0 fw-bold">
                <i className="bi bi-check-circle me-3"></i>
                Order Confirmed!
              </h1>
              <p className="mb-0 opacity-75">Thank you for your purchase</p>
            </div>
            <div className="col-md-4 text-md-end">
              <span className="order-number">
                {order.orderNumber}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="row">
          {/* Order Details */}
          <div className="col-lg-8">
            {/* Order Status */}
            <div className="card order-card">
              <div className="card-header bg-primary text-white">
                <h5 className="mb-0 fw-bold">
                  <i className="bi bi-info-circle me-2"></i>
                  Order Status
                </h5>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Order Status:</label>
                    <div>
                      <span className={`badge bg-${getStatusColor(order.orderStatus)} status-badge`}>
                        {order.orderStatus}
                      </span>
                    </div>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Payment Status:</label>
                    <div>
                      <span className={`badge bg-${getPaymentStatusColor(order.paymentStatus)} status-badge`}>
                        {order.paymentStatus}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Order Date:</label>
                    <p className="mb-0">{new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-bold">Estimated Delivery:</label>
                    <p className="mb-0">{new Date(order.estimatedDelivery).toLocaleDateString('en-IN')}</p>
                  </div>
                </div>
                {order.notes && (
                  <div className="mb-3">
                    <label className="form-label fw-bold">Order Notes:</label>
                    <p className="mb-0 text-muted">{order.notes}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Order Items */}
            <div className="card order-card">
              <div className="card-header bg-primary text-white">
                <h5 className="mb-0 fw-bold">
                  <i className="bi bi-box me-2"></i>
                  Order Items ({order.items.length})
                </h5>
              </div>
              <div className="card-body">
                {order.items.map((item, index) => (
                  <div key={index} className="order-item">
                    <img 
                      src={getImageSrc(item.product)} 
                      alt={item.product?.name || item.name}
                      className="item-image"
                      onError={(e) => {
                        e.target.src = '/placeholder-image.jpg';
                      }}
                    />
                    <div className="flex-grow-1">
                      <h6 className="mb-1 fw-bold">{item.product?.name || item.name}</h6>
                      <p className="mb-1 text-muted">Quantity: {item.quantity}</p>
                      <p className="mb-0 fw-bold text-primary">
                        ₹{item.price?.toLocaleString('en-IN')} each
                      </p>
                    </div>
                    <div className="text-end">
                      <h6 className="fw-bold text-success">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </h6>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Information */}
            <div className="card order-card">
              <div className="card-header bg-primary text-white">
                <h5 className="mb-0 fw-bold">
                  <i className="bi bi-geo-alt me-2"></i>
                  Shipping Information
                </h5>
              </div>
              <div className="card-body">
                <div className="shipping-info">
                  <h6 className="fw-bold mb-3">{order.shippingAddress.fullName}</h6>
                  <p className="mb-2">{order.shippingAddress.address}</p>
                  <p className="mb-2">
                    {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}
                  </p>
                  <p className="mb-0">
                    <i className="bi bi-telephone me-2"></i>
                    {order.shippingAddress.phone}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="col-lg-4">
            <div className="card order-card">
              <div className="card-header bg-primary text-white">
                <h5 className="mb-0 fw-bold">
                  <i className="bi bi-receipt me-2"></i>
                  Order Summary
                </h5>
              </div>
              <div className="card-body">
                <div className="mb-3">
                  <div className="d-flex justify-content-between mb-2">
                    <span>Subtotal:</span>
                    <span>₹{order.subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Shipping:</span>
                    <span>{order.shipping === 0 ? 'FREE' : `₹${order.shipping.toLocaleString('en-IN')}`}</span>
                  </div>
                  <div className="d-flex justify-content-between fw-bold fs-5 text-primary">
                    <span>Total:</span>
                    <span>₹{order.total.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">Payment Method:</label>
                  <p className="mb-0 text-muted">{order.paymentMethod}</p>
                </div>

                {/* Download Invoice Button */}
                <div className="mb-3">
                  <button
                    className="download-invoice-btn w-100"
                    onClick={downloadInvoice}
                    disabled={downloadingInvoice}
                  >
                    {downloadingInvoice ? (
                      <>
                        <div className="spinner-border spinner-border-sm me-2" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </div>
                        Downloading...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-download me-2"></i>
                        Download Invoice
                      </>
                    )}
                  </button>
                </div>

                {/* Action Buttons */}
                <div className="d-grid gap-2">
                  <Link to="/products" className="btn btn-outline-primary">
                    <i className="bi bi-arrow-left me-2"></i>
                    Continue Shopping
                  </Link>
                  <Link to="/orders" className="btn btn-outline-secondary">
                    <i className="bi bi-list me-2"></i>
                    View All Orders
                  </Link>
                </div>
              </div>
            </div>

            {/* Help Section */}
            <div className="card order-card">
              <div className="card-header bg-info text-white">
                <h5 className="mb-0 fw-bold">
                  <i className="bi bi-question-circle me-2"></i>
                  Need Help?
                </h5>
              </div>
              <div className="card-body">
                <p className="mb-2">If you have any questions about your order:</p>
                <ul className="list-unstyled">
                  <li><i className="bi bi-envelope me-2"></i>support@wishu.com</li>
                  <li><i className="bi bi-telephone me-2"></i>+91 98765 43210</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary; 