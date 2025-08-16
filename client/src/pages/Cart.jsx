import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { CartWishlistContext } from '../context/CartWishlistContext';

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const navigate = useNavigate();
  const { setCartCount } = useContext(CartWishlistContext);

  const showSessionExpired = () => {
    alert('Session expired, please login again.');
    navigate('/login');
  };

  const fetchCart = async () => {
    const token = localStorage.getItem('wishu_token');
    if (!token) {
      showSessionExpired();
      return;
    }
    try {
      const res = await axios.get('/api/cart', { headers: { Authorization: `Bearer ${token}` } });
      setCartItems(res.data.cart || []);
      setCartCount((res.data.cart || []).length);
    } catch (err) {
      if (err.response && err.response.status === 401) showSessionExpired();
      else setCartItems([]);
      setCartCount(0);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const updateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) return;
    if (updating) return; // Prevent rapid clicking
    
    setUpdating(true);
    const token = localStorage.getItem('wishu_token');
    if (!token) {
      showSessionExpired();
      return;
    }
    try {
      await axios.post('/api/cart', { productId, quantity: newQuantity }, { headers: { Authorization: `Bearer ${token}` } });
      fetchCart();
    } catch (err) {
      if (err.response && err.response.status === 401) showSessionExpired();
      else alert('Error updating quantity');
    } finally {
      setUpdating(false);
    }
  };

  const removeItem = async (productId) => {
    if (!window.confirm('Are you sure you want to remove this item from your cart?')) return;
    
    setUpdating(true);
    const token = localStorage.getItem('wishu_token');
    if (!token) {
      showSessionExpired();
      return;
    }
    try {
      await axios.delete(`/api/cart/${productId}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchCart();
    } catch (err) {
      if (err.response && err.response.status === 401) showSessionExpired();
      else alert('Error removing item');
    } finally {
      setUpdating(false);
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

  const subtotal = cartItems.reduce((sum, item) => sum + ((item.product?.price || 0) * item.quantity), 0);
  const shipping = subtotal > 5000 ? 0 : 200; // Free shipping over ₹5,000
  const total = subtotal + shipping;

  if (loading) {
    return (
      <div className="min-vh-100 bg-light d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 text-muted">Loading your cart...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page min-vh-100 bg-light">
      <style dangerouslySetInnerHTML={{
        __html: `
          @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
          
          * {
            font-family: 'Poppins', sans-serif;
          }
          
          .cart-page {
            padding-top: 2rem;
            padding-bottom: 3rem;
          }
          
          .cart-header {
            background: linear-gradient(135deg, #0d8bff 0%, #0056b3 100%);
            color: white;
            padding: 2rem 0;
            margin-bottom: 2rem;
          }
          
          .cart-item-card {
            transition: all 0.3s ease;
            border: none;
            border-radius: 15px;
            overflow: hidden;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          }
          
          .cart-item-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(0,0,0,0.15);
          }
          
          .quantity-controls {
            display: flex;
            align-items: center;
            gap: 0.5rem;
          }
          
          .quantity-btn {
            width: 35px;
            height: 35px;
            border-radius: 50%;
            border: 2px solid #0d8bff;
            background: white;
            color: #0d8bff;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease;
            font-weight: 600;
          }
          
          .quantity-btn:hover {
            background: #0d8bff;
            color: white;
            transform: scale(1.1);
          }
          
          .quantity-btn:disabled {
            opacity: 0.5;
            cursor: not-allowed;
            transform: none;
          }
          
          .remove-btn {
            background: #dc3545;
            border: none;
            color: white;
            padding: 0.5rem 1rem;
            border-radius: 25px;
            transition: all 0.3s ease;
            font-weight: 500;
          }
          
          .remove-btn:hover {
            background: #c82333;
            transform: translateY(-2px);
            box-shadow: 0 4px 15px rgba(220, 53, 69, 0.4);
          }
          
          .checkout-btn {
            background: linear-gradient(45deg, #fbb034, #ff6b35);
            border: none;
            color: white;
            padding: 1rem 2rem;
            border-radius: 50px;
            font-weight: 600;
            font-size: 1.1rem;
            transition: all 0.3s ease;
            text-transform: uppercase;
            letter-spacing: 1px;
          }
          
          .checkout-btn:hover {
            transform: translateY(-3px);
            box-shadow: 0 8px 25px rgba(251, 176, 52, 0.4);
            color: white;
          }
          
          .summary-card {
            background: white;
            border-radius: 15px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
            border: none;
          }
          
          .summary-item {
            display: flex;
            justify-content: space-between;
            padding: 0.75rem 0;
            border-bottom: 1px solid #e9ecef;
          }
          
          .summary-item:last-child {
            border-bottom: none;
            font-weight: 600;
            font-size: 1.1rem;
            color: #0d8bff;
          }
          
          .empty-cart {
            text-align: center;
            padding: 4rem 2rem;
          }
          
          .empty-cart i {
            font-size: 4rem;
            color: #6c757d;
            margin-bottom: 1rem;
          }
          
          .continue-shopping-btn {
            background: #0d8bff;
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
            background: #0056b3;
            transform: translateY(-2px);
            box-shadow: 0 4px 15px rgba(13, 139, 255, 0.4);
            color: white;
            text-decoration: none;
          }
          
          .product-image {
            width: 100px;
            height: 100px;
            object-fit: cover;
            border-radius: 10px;
          }
          
          @media (max-width: 768px) {
            .cart-item-card {
              margin-bottom: 1rem;
            }
            
            .product-image {
              width: 80px;
              height: 80px;
            }
            
            .quantity-controls {
              justify-content: center;
              margin: 1rem 0;
            }
          }
        `
      }} />

      {/* Header */}
      <div className="cart-header">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-8">
              <h1 className="mb-0 fw-bold">
                <i className="bi bi-cart3 me-3"></i>
                Shopping Cart
              </h1>
              <p className="mb-0 opacity-75">Review your items and proceed to checkout</p>
            </div>
            <div className="col-md-4 text-md-end">
              <span className="badge bg-light text-dark fs-6 px-3 py-2">
                {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <i className="bi bi-cart-x"></i>
            <h2 className="text-muted mb-3">Your cart is empty</h2>
            <p className="text-muted mb-4">Looks like you haven't added any products to your cart yet.</p>
            <Link to="/products" className="continue-shopping-btn">
              <i className="bi bi-arrow-left me-2"></i>
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="row">
            {/* Cart Items */}
            <div className="col-lg-8">
              <div className="row g-4">
                {cartItems.map(item => (
                  <div key={item.product?._id || item.product?.id} className="col-12">
                    <div className="card cart-item-card">
                      <div className="card-body">
                        <div className="row align-items-center">
                          {/* Product Image */}
                          <div className="col-md-2 col-4 text-center">
                            <img 
                              src={getImageSrc(item.product)} 
                              alt={item.product?.name}
                              className="product-image"
                              onError={(e) => {
                                e.target.src = '/placeholder-image.jpg';
                              }}
                            />
                          </div>
                          
                          {/* Product Details */}
                          <div className="col-md-4 col-8">
                            <h6 className="fw-bold mb-2">{item.product?.name}</h6>
                            <p className="text-primary fw-bold mb-1">
                              ₹{item.product?.price?.toLocaleString('en-IN')}
                            </p>
                            <small className="text-muted">SKU: {item.product?.sku || 'N/A'}</small>
                          </div>
                          
                          {/* Quantity Controls */}
                          <div className="col-md-3 col-6">
                            <div className="quantity-controls">
                              <button 
                                className="quantity-btn"
                                onClick={() => updateQuantity(item.product?._id || item.product?.id, item.quantity - 1)}
                                disabled={updating || item.quantity <= 1}
                              >
                                {updating ? (
                                  <div className="spinner-border spinner-border-sm" role="status">
                                    <span className="visually-hidden">Loading...</span>
                                  </div>
                                ) : (
                                  <i className="bi bi-dash"></i>
                                )}
                              </button>
                              <span className="fw-bold fs-5 px-3">{item.quantity}</span>
                              <button 
                                className="quantity-btn"
                                onClick={() => updateQuantity(item.product?._id || item.product?.id, item.quantity + 1)}
                                disabled={updating}
                              >
                                {updating ? (
                                  <div className="spinner-border spinner-border-sm" role="status">
                                    <span className="visually-hidden">Loading...</span>
                                  </div>
                                ) : (
                                  <i className="bi bi-plus"></i>
                                )}
                              </button>
                            </div>
                          </div>
                          
                          {/* Item Total */}
                          <div className="col-md-2 col-3 text-center">
                            <p className="fw-bold text-success mb-0">
                              ₹{((item.product?.price || 0) * item.quantity).toLocaleString('en-IN')}
                            </p>
                          </div>
                          
                          {/* Remove Button */}
                          <div className="col-md-1 col-3 text-center">
                            <button 
                              className="remove-btn"
                              onClick={() => removeItem(item.product?._id || item.product?.id)}
                              disabled={updating}
                            >
                              {updating ? (
                                <div className="spinner-border spinner-border-sm" role="status">
                                  <span className="visually-hidden">Loading...</span>
                                </div>
                              ) : (
                                <i className="bi bi-trash"></i>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Order Summary */}
            <div className="col-lg-4">
              <div className="card summary-card sticky-top" style={{ top: '2rem' }}>
                <div className="card-header bg-primary text-white">
                  <h5 className="mb-0 fw-bold">
                    <i className="bi bi-receipt me-2"></i>
                    Order Summary
                  </h5>
                </div>
                <div className="card-body">
                  <div className="summary-item">
                    <span>Subtotal ({cartItems.length} items):</span>
                    <span>₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="summary-item">
                    <span>Shipping:</span>
                    <span>{shipping === 0 ? 'FREE' : `₹${shipping.toLocaleString('en-IN')}`}</span>
                  </div>
                  {shipping > 0 && (
                    <div className="summary-item">
                      <small className="text-muted">
                        Free shipping on orders over ₹5,000
                      </small>
                    </div>
                  )}
                  <div className="summary-item">
                    <span>Total:</span>
                    <span>₹{total.toLocaleString('en-IN')}</span>
                  </div>
                  
                  <div className="mt-4">
                    <Link to="/checkout" className="btn checkout-btn w-100">
                      <i className="bi bi-credit-card me-2"></i>
                      Proceed to Checkout
                    </Link>
                  </div>
                  
                  <div className="text-center mt-3">
                    <Link to="/products" className="text-decoration-none">
                      <i className="bi bi-arrow-left me-1"></i>
                      Continue Shopping
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart; 