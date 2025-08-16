import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { CartWishlistContext } from '../context/CartWishlistContext';

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const navigate = useNavigate();
  const { setWishlistCount } = useContext(CartWishlistContext);

  const showSessionExpired = () => {
    alert('Session expired, please login again.');
    navigate('/login');
  };

  const fetchWishlist = async () => {
    const token = localStorage.getItem('wishu_token');
    if (!token) {
      showSessionExpired();
      return;
    }
    try {
      const res = await axios.get('/api/wishlist', { headers: { Authorization: `Bearer ${token}` } });
      setWishlist(res.data.wishlist || []);
      setWishlistCount((res.data.wishlist || []).length);
    } catch (err) {
      if (err.response && err.response.status === 401) showSessionExpired();
      else setWishlist([]);
      setWishlistCount(0);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const removeFromWishlist = async (productId) => {
    if (!window.confirm('Are you sure you want to remove this item from your wishlist?')) return;
    
    setUpdating(true);
    const token = localStorage.getItem('wishu_token');
    if (!token) {
      showSessionExpired();
      return;
    }
    try {
      await axios.delete(`/api/wishlist/${productId}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchWishlist();
    } catch (err) {
      if (err.response && err.response.status === 401) showSessionExpired();
      else alert('Error removing from wishlist');
    } finally {
      setUpdating(false);
    }
  };

  const addToCart = async (productId) => {
    setUpdating(true);
    const token = localStorage.getItem('wishu_token');
    if (!token) {
      showSessionExpired();
      return;
    }
    try {
      await axios.post('/api/cart', { productId, quantity: 1 }, { headers: { Authorization: `Bearer ${token}` } });
      alert('Added to cart!');
    } catch (err) {
      if (err.response && err.response.status === 401) showSessionExpired();
      else alert('Error adding to cart');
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

  if (loading) {
    return (
      <div className="min-vh-100 bg-light d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 text-muted">Loading your wishlist...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="wishlist-page min-vh-100 bg-light">
      <style dangerouslySetInnerHTML={{
        __html: `
          @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
          
          * {
            font-family: 'Poppins', sans-serif;
          }
          
          .wishlist-page {
            padding-top: 2rem;
            padding-bottom: 3rem;
          }
          
          .wishlist-header {
            background: linear-gradient(135deg, #fbb034 0%, #ff6b35 100%);
            color: white;
            padding: 2rem 0;
            margin-bottom: 2rem;
          }
          
          .wishlist-card {
            transition: all 0.3s ease;
            border: none;
            border-radius: 15px;
            overflow: hidden;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            height: 100%;
          }
          
          .wishlist-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 15px 35px rgba(0,0,0,0.15);
          }
          
          .product-image {
            width: 100%;
            height: 200px;
            object-fit: cover;
            transition: transform 0.3s ease;
          }
          
          .wishlist-card:hover .product-image {
            transform: scale(1.05);
          }
          
          .add-to-cart-btn {
            background: #0d8bff;
            border: none;
            color: white;
            padding: 0.75rem 1.5rem;
            border-radius: 25px;
            font-weight: 500;
            transition: all 0.3s ease;
            width: 100%;
            margin-bottom: 0.5rem;
          }
          
          .add-to-cart-btn:hover {
            background: #0056b3;
            transform: translateY(-2px);
            box-shadow: 0 4px 15px rgba(13, 139, 255, 0.4);
            color: white;
          }
          
          .remove-wishlist-btn {
            background: #dc3545;
            border: none;
            color: white;
            padding: 0.75rem 1.5rem;
            border-radius: 25px;
            font-weight: 500;
            transition: all 0.3s ease;
            width: 100%;
          }
          
          .remove-wishlist-btn:hover {
            background: #c82333;
            transform: translateY(-2px);
            box-shadow: 0 4px 15px rgba(220, 53, 69, 0.4);
            color: white;
          }
          
          .empty-wishlist {
            text-align: center;
            padding: 4rem 2rem;
          }
          
          .empty-wishlist i {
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
          
          .price-badge {
            background: linear-gradient(45deg, #fbb034, #ff6b35);
            color: white;
            padding: 0.5rem 1rem;
            border-radius: 20px;
            font-weight: 600;
            font-size: 1.1rem;
          }
          
          .rating-stars {
            color: #ffc107;
          }
          
          .category-badge {
            background: #e9ecef;
            color: #6c757d;
            padding: 0.25rem 0.75rem;
            border-radius: 15px;
            font-size: 0.8rem;
            font-weight: 500;
          }
          
          .wishlist-stats {
            background: white;
            border-radius: 15px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
            padding: 1.5rem;
            margin-bottom: 2rem;
          }
          
          @media (max-width: 768px) {
            .wishlist-card {
              margin-bottom: 1rem;
            }
            
            .product-image {
              height: 150px;
            }
          }
        `
      }} />

      {/* Header */}
      <div className="wishlist-header">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-8">
              <h1 className="mb-0 fw-bold">
                <i className="bi bi-heart-fill me-3"></i>
                Your Wishlist
              </h1>
              <p className="mb-0 opacity-75">Save your favorite products for later</p>
            </div>
            <div className="col-md-4 text-md-end">
              <span className="badge bg-light text-dark fs-6 px-3 py-2">
                {wishlist.length} {wishlist.length === 1 ? 'item' : 'items'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Stats Card */}
        {wishlist.length > 0 && (
          <div className="wishlist-stats">
            <div className="row text-center">
              <div className="col-md-4">
                <h4 className="text-primary mb-1">{wishlist.length}</h4>
                <p className="text-muted mb-0">Total Items</p>
              </div>
              <div className="col-md-4">
                <h4 className="text-success mb-1">
                  ₹{wishlist.reduce((sum, item) => sum + (item.price || 0), 0).toLocaleString('en-IN')}
                </h4>
                <p className="text-muted mb-0">Total Value</p>
              </div>
              <div className="col-md-4">
                <h4 className="text-warning mb-1">
                  {Math.round(wishlist.reduce((sum, item) => sum + (item.ratings?.average || 0), 0) / wishlist.length * 10) / 10}
                </h4>
                <p className="text-muted mb-0">Avg Rating</p>
              </div>
            </div>
          </div>
        )}

        {wishlist.length === 0 ? (
          <div className="empty-wishlist">
            <i className="bi bi-heart"></i>
            <h2 className="text-muted mb-3">Your wishlist is empty</h2>
            <p className="text-muted mb-4">Start adding your favorite products to your wishlist!</p>
            <Link to="/products" className="continue-shopping-btn">
              <i className="bi bi-arrow-left me-2"></i>
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="row g-4">
            {wishlist.map(product => (
              <div key={product._id || product.id} className="col-lg-4 col-md-6 col-12">
                <div className="card wishlist-card">
                  <div className="position-relative">
                    <img 
                      src={getImageSrc(product)} 
                      className="product-image" 
                      alt={product.name}
                      onError={(e) => {
                        e.target.src = '/placeholder-image.jpg';
                      }}
                    />
                    <div className="position-absolute top-0 start-0 m-2">
                      <span className="category-badge">{product.category}</span>
                    </div>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <div className="position-absolute top-0 end-0 m-2">
                        <span className="badge bg-danger">
                          {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title fw-bold mb-2" style={{ minHeight: '3rem' }}>
                      {product.name}
                    </h5>
                    
                    <div className="mb-2">
                      <div className="rating-stars mb-1">
                        {[...Array(5)].map((_, i) => (
                          <i key={i} className={`bi bi-star${i < Math.floor(product.ratings?.average || 4) ? '-fill' : ''}`}></i>
                        ))}
                        <small className="text-muted ms-2">({product.ratings?.count || 0})</small>
                      </div>
                    </div>
                    
                    <div className="mb-3">
                      <span className="price-badge">
                        ₹{product.price?.toLocaleString('en-IN')}
                      </span>
                      {product.originalPrice && product.originalPrice > product.price && (
                        <span className="text-muted text-decoration-line-through ms-2">
                          ₹{product.originalPrice?.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                    
                    <div className="mt-auto">
                      <button
                        className="add-to-cart-btn"
                        onClick={() => addToCart(product._id || product.id)}
                        disabled={updating}
                      >
                        {updating ? (
                          <div className="spinner-border spinner-border-sm me-2" role="status">
                            <span className="visually-hidden">Loading...</span>
                          </div>
                        ) : (
                          <i className="bi bi-cart-plus me-2"></i>
                        )}
                        Add to Cart
                      </button>
                      
                      <button
                        className="remove-wishlist-btn"
                        onClick={() => removeFromWishlist(product._id || product.id)}
                        disabled={updating}
                      >
                        <i className="bi bi-heart-break me-2"></i>
                        Remove from Wishlist
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* Bottom CTA */}
        {wishlist.length > 0 && (
          <div className="text-center mt-5">
            <Link to="/products" className="continue-shopping-btn me-3">
              <i className="bi bi-arrow-left me-2"></i>
              Continue Shopping
            </Link>
            <Link to="/cart" className="btn btn-outline-primary">
              <i className="bi bi-cart3 me-2"></i>
              View Cart
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist; 