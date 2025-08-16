import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingInvoice, setDownloadingInvoice] = useState(null);
  const navigate = useNavigate();

  const showSessionExpired = () => {
    alert('Session expired, please login again.');
    navigate('/login');
  };

  const fetchOrders = async () => {
    const token = localStorage.getItem('wishu_token');
    if (!token) {
      showSessionExpired();
      return;
    }
    try {
      const res = await axios.get('/api/orders', { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      setOrders(res.data.orders || []);
    } catch (err) {
      if (err.response && err.response.status === 401) showSessionExpired();
      else setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const downloadInvoice = async (orderId, orderNumber) => {
    const token = localStorage.getItem('wishu_token');
    if (!token) {
      showSessionExpired();
      return;
    }

    setDownloadingInvoice(orderId);
    try {
      const response = await axios.get(`/api/orders/${orderId}/invoice`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `WISHU-Invoice-${orderNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Invoice download error:', error);
      if (error.response?.status === 401) {
        showSessionExpired();
      } else {
        alert('Failed to download invoice. Please try again.');
      }
    } finally {
      setDownloadingInvoice(null);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-vh-100 bg-light d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 text-muted">Loading your orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="orders-page min-vh-100 bg-light">
      <style dangerouslySetInnerHTML={{
        __html: `
          @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
          
          * {
            font-family: 'Poppins', sans-serif;
          }
          
          .orders-page {
            padding-top: 2rem;
            padding-bottom: 3rem;
          }
          
          .orders-header {
            background: linear-gradient(135deg, #0d8bff 0%, #0056b3 100%);
            color: white;
            padding: 2rem 0;
            margin-bottom: 2rem;
            border-radius: 0 0 20px 20px;
          }
          
          .order-card {
            background: white;
            border-radius: 15px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
            border: none;
            margin-bottom: 1.5rem;
            transition: all 0.3s ease;
            overflow: hidden;
          }
          
          .order-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(0,0,0,0.15);
          }
          
          .order-header {
            background: linear-gradient(45deg, #f8f9fa, #e9ecef);
            padding: 1rem 1.5rem;
            border-bottom: 1px solid #dee2e6;
          }
          
          .order-number {
            background: linear-gradient(45deg, #fbb034, #ff6b35);
            color: white;
            padding: 0.5rem 1rem;
            border-radius: 20px;
            font-weight: 600;
            font-size: 0.9rem;
            display: inline-block;
          }
          
          .status-badge {
            padding: 0.5rem 1rem;
            border-radius: 20px;
            font-weight: 500;
            font-size: 0.8rem;
          }
          
          .order-item {
            display: flex;
            align-items: center;
            padding: 0.75rem 0;
            border-bottom: 1px solid #f8f9fa;
          }
          
          .order-item:last-child {
            border-bottom: none;
          }
          
          .item-image {
            width: 50px;
            height: 50px;
            object-fit: cover;
            border-radius: 8px;
            margin-right: 1rem;
          }
          
          .action-btn {
            background: #0d8bff;
            border: none;
            color: white;
            padding: 0.5rem 1rem;
            border-radius: 20px;
            font-weight: 500;
            transition: all 0.3s ease;
            text-decoration: none;
            display: inline-block;
            margin: 0.25rem;
            font-size: 0.9rem;
          }
          
          .action-btn:hover {
            background: #0056b3;
            transform: translateY(-2px);
            box-shadow: 0 4px 15px rgba(13, 139, 255, 0.4);
            color: white;
            text-decoration: none;
          }
          
          .download-invoice-btn {
            background: #28a745;
          }
          
          .download-invoice-btn:hover {
            background: #218838;
            box-shadow: 0 4px 15px rgba(40, 167, 69, 0.4);
          }
          
          .empty-orders {
            text-align: center;
            padding: 4rem 2rem;
            background: white;
            border-radius: 15px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
          }
          
          .empty-orders i {
            font-size: 4rem;
            color: #6c757d;
            margin-bottom: 1rem;
          }
          
          .continue-shopping-btn {
            background: linear-gradient(45deg, #0d8bff, #0056b3);
            border: none;
            color: white;
            padding: 0.75rem 2rem;
            border-radius: 25px;
            font-weight: 500;
            transition: all 0.3s ease;
            text-decoration: none;
            display: inline-block;
          }
          
          .continue-shopping-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 15px rgba(13, 139, 255, 0.4);
            color: white;
            text-decoration: none;
          }
          
          .order-total {
            background: linear-gradient(45deg, #fbb034, #ff6b35);
            color: white;
            padding: 1rem;
            border-radius: 10px;
            margin-top: 1rem;
          }
          
          @media (max-width: 768px) {
            .order-item {
              flex-direction: column;
              text-align: center;
            }
            
            .item-image {
              margin-right: 0;
              margin-bottom: 0.5rem;
            }
          }
        `
      }} />

      {/* Header */}
      <div className="orders-header">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-8">
              <h1 className="mb-0 fw-bold">
                <i className="bi bi-receipt me-3"></i>
                My Orders
              </h1>
              <p className="mb-0 opacity-75">Track your purchases and download invoices</p>
            </div>
            <div className="col-md-4 text-md-end">
              <Link to="/products" className="btn btn-outline-light">
                <i className="bi bi-arrow-left me-2"></i>
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {orders.length === 0 ? (
          <div className="empty-orders">
            <i className="bi bi-box"></i>
            <h2 className="text-muted mb-3">No orders yet</h2>
            <p className="text-muted mb-4">Start shopping to see your orders here!</p>
            <Link to="/products" className="continue-shopping-btn">
              <i className="bi bi-arrow-left me-2"></i>
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="row">
            {orders.map(order => (
              <div key={order._id} className="col-12">
                <div className="card order-card">
                  {/* Order Header */}
                  <div className="order-header">
                    <div className="row align-items-center">
                      <div className="col-md-3">
                        <span className="order-number">{order.orderNumber}</span>
                        <p className="mb-0 text-muted small mt-1">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <div className="col-md-2 text-center">
                        <span className={`badge bg-${getStatusColor(order.orderStatus)} status-badge`}>
                          {order.orderStatus}
                        </span>
                      </div>
                      <div className="col-md-2 text-center">
                        <span className={`badge bg-${getPaymentStatusColor(order.paymentStatus)} status-badge`}>
                          {order.paymentStatus}
                        </span>
                      </div>
                      <div className="col-md-3 text-center">
                        <p className="mb-0 fw-bold text-primary">
                          ₹{order.total.toLocaleString('en-IN')}
                        </p>
                        <small className="text-muted">{order.items.length} items</small>
                      </div>
                      <div className="col-md-2 text-end">
                        <div className="d-flex flex-column gap-1">
                          <Link 
                            to={`/order-summary/${order._id}`} 
                            className="action-btn"
                            title="View Order Details"
                          >
                            <i className="bi bi-eye"></i>
                          </Link>
                          <button
                            className="action-btn download-invoice-btn"
                            onClick={() => downloadInvoice(order._id, order.orderNumber)}
                            disabled={downloadingInvoice === order._id}
                            title="Download Invoice"
                          >
                            {downloadingInvoice === order._id ? (
                              <i className="bi bi-arrow-clockwise spin"></i>
                            ) : (
                              <i className="bi bi-download"></i>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="card-body">
                    <h6 className="fw-bold mb-3">
                      <i className="bi bi-box me-2"></i>
                      Order Items
                    </h6>
                    {order.items.map((item, index) => (
                      <div key={index} className="order-item">
                        <img 
                          src={item.product?.images?.[0] || '/placeholder-image.jpg'} 
                          alt={item.product?.name || item.name}
                          className="item-image"
                          onError={(e) => {
                            e.target.src = '/placeholder-image.jpg';
                          }}
                        />
                        <div className="flex-grow-1">
                          <h6 className="mb-1 fw-bold">{item.product?.name || item.name}</h6>
                          <p className="mb-0 text-muted">Qty: {item.quantity}</p>
                        </div>
                        <div className="text-end">
                          <p className="mb-0 fw-bold text-success">
                            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                          </p>
                          <small className="text-muted">₹{item.price.toLocaleString('en-IN')} each</small>
                        </div>
                      </div>
                    ))}

                    {/* Order Total */}
                    <div className="order-total">
                      <div className="row align-items-center">
                        <div className="col-md-6">
                          <h6 className="mb-0 fw-bold">Order Total</h6>
                          <small className="opacity-75">Including shipping</small>
                        </div>
                        <div className="col-md-6 text-end">
                          <h5 className="mb-0 fw-bold">₹{order.total.toLocaleString('en-IN')}</h5>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders; 