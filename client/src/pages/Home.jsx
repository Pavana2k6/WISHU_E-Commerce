import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import logoImg from '../assets/logo.png';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [cartCount, setCartCount] = useState(3);
  const [wishlistCount, setWishlistCount] = useState(5);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [subscriberEmail, setSubscriberEmail] = useState("");
  const [subscribeStatus, setSubscribeStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    fetchProducts();
    fetchOffers();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      console.log('Fetching products for home page...');
      const response = await axios.get('/api/products?limit=8');
      
      console.log('Products response:', response.data);
      
      if (response.data.success) {
        const productsData = response.data.products || [];
        setProducts(productsData);
        
        // Get featured products (first 4 for hero section)
        const featured = Array.isArray(productsData) ? productsData.slice(0, 4) : [];
        setFeaturedProducts(featured);
        console.log(`Loaded ${productsData.length} products, ${featured.length} featured`);
      } else {
        console.error('Failed to fetch products:', response.data.message);
        setProducts([]);
        setFeaturedProducts([]);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
      setFeaturedProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchOffers = async () => {
    try {
      const response = await axios.get('/api/offers');
      console.log('Offers response:', response.data);
      
      if (response.data.success) {
        // Filter for active offers only
        const activeOffers = response.data.data.filter(offer => {
          const now = new Date();
          const startDate = new Date(offer.startDate);
          const endDate = new Date(offer.endDate);
          return offer.isActive && now >= startDate && now <= endDate && offer.usedCount < offer.usageLimit;
        });
        console.log(`Loaded ${activeOffers.length} active offers`);
        setOffers(activeOffers);
      } else {
        console.error('Failed to fetch offers:', response.data.message);
        setOffers([]);
      }
    } catch (error) {
      console.error('Error fetching offers:', error);
      setOffers([]);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Add to Cart
  const addToCart = async (productId) => {
    const token = localStorage.getItem('wishu_token');
    if (!token) {
      alert('Please login to add items to cart.');
      return;
    }
    try {
      await axios.post('/api/cart', { productId, quantity: 1 }, { headers: { Authorization: `Bearer ${token}` } });
      alert('Added to cart!');
    } catch (err) {
      if (err.response && err.response.status === 401) {
        alert('Session expired, please login again.');
        window.location.href = '/login';
      } else {
        alert('Error adding to cart.');
      }
    }
  };

  // Add to Wishlist
  const addToWishlist = async (productId) => {
    const token = localStorage.getItem('wishu_token');
    if (!token) {
      alert('Please login to add items to wishlist.');
      return;
    }
    try {
      await axios.post('/api/wishlist', { productId }, { headers: { Authorization: `Bearer ${token}` } });
      alert('Added to wishlist!');
    } catch (err) {
      if (err.response && err.response.status === 401) {
        alert('Session expired, please login again.');
        window.location.href = '/login';
      } else {
        alert('Error adding to wishlist.');
      }
    }
  };

  // Determine if user is logged in using localStorage
  let localUser = null;
  try {
    localUser = JSON.parse(localStorage.getItem('wishu_user'));
  } catch {}
  const isLoggedIn = !!(localUser && localUser.email);

  // Handle image display
  const getImageSrc = (product) => {
    if (product.images && product.images.length > 0) {
      const imagePath = product.images[0];
      // If it's a local asset path, try to import it
      if (imagePath.startsWith('/src/assets/')) {
        const fileName = imagePath.split('/').pop();
        try {
          // Dynamic import for assets
          return new URL(`../assets/${fileName}`, import.meta.url).href;
        } catch (error) {
          console.warn(`Could not load image: ${fileName}`);
          return '/placeholder-image.jpg';
        }
      }
      return imagePath;
    }
    return '/placeholder-image.jpg';
  };

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setSubscribeStatus({ type: '', message: '' });
    if (!subscriberEmail.trim()) {
      setSubscribeStatus({ type: 'error', message: 'Please enter your email.' });
      return;
    }
    try {
      const res = await axios.post('/api/subscribe', { email: subscriberEmail.trim() });
      setSubscribeStatus({ type: 'success', message: res.data.message || 'Thank you for subscribing!' });
      setSubscriberEmail("");
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setSubscribeStatus({ type: 'error', message: err.response.data.message });
      } else {
        setSubscribeStatus({ type: 'error', message: 'Something went wrong. Please try again.' });
      }
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="home-page">
      <style dangerouslySetInnerHTML={{
        __html: `
          @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
          
          * {
            font-family: 'Poppins', sans-serif;
          }
          
          /* Navbar Styles */
          .navbar {
            transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            background: ${isScrolled ? 'rgba(255, 255, 255, 0.95)' : 'transparent'} !important;
            backdrop-filter: ${isScrolled ? 'blur(20px)' : 'none'};
            box-shadow: ${isScrolled ? '0 4px 30px rgba(0,0,0,0.1)' : 'none'};
            padding: ${isScrolled ? '0.5rem 0' : '1rem 0'};
          }
          
          .navbar-brand {
            font-weight: 700;
            font-size: ${isScrolled ? '1.8rem' : '2.2rem'};
            color: #007bff !important;
            transition: all 0.3s ease;
            text-decoration: none;
            position: relative;
          }
          
          .navbar-brand::after {
            content: '';
            position: absolute;
            bottom: -2px;
            left: 0;
            width: 0;
            height: 2px;
            background: linear-gradient(45deg, #007bff, #fbb034);
            transition: width 0.3s ease;
          }
          
          .navbar-brand:hover::after {
            width: 100%;
          }
          
          .nav-link {
            position: relative;
            font-weight: 500;
            color: #333 !important;
            transition: all 0.3s ease;
            padding: 0.5rem 1rem !important;
            border-radius: 8px;
            margin: 0 0.2rem;
          }
          
          .nav-link::before {
            content: '';
            position: absolute;
            bottom: 0;
            left: 50%;
            width: 0;
            height: 2px;
            background: linear-gradient(45deg, #007bff, #fbb034);
            transition: all 0.3s ease;
            transform: translateX(-50%);
          }
          
          .nav-link:hover::before {
            width: 80%;
          }
          
          .nav-link:hover {
            color: #007bff !important;
            transform: translateY(-2px);
          }
          
          /* Search Bar Styles */
          .search-container {
            position: relative;
            transition: all 0.3s ease;
          }
          
          .search-input {
            border: 2px solid #e9ecef;
            border-radius: 25px;
            padding: 12px 20px 12px 50px;
            transition: all 0.3s ease;
            background: rgba(255, 255, 255, 0.9);
            backdrop-filter: blur(10px);
          }
          
          .search-input:focus {
            border-color: #007bff;
            box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
            transform: scale(1.02);
          }
          
          .search-icon {
            position: absolute;
            left: 20px;
            top: 50%;
            transform: translateY(-50%);
            color: #6c757d;
            z-index: 10;
          }
          
          /* Hero Section Styles */
          .hero-section {
            background: linear-gradient(135deg, #007bff 0%, #0056b3 100%);
            color: white;
            padding: 100px 0;
            position: relative;
            overflow: hidden;
          }
          
          .hero-section::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"><polygon fill="rgba(255,255,255,0.1)" points="0,1000 1000,0 1000,1000"/></svg>');
            background-size: cover;
          }
          
          .hero-content {
            position: relative;
            z-index: 2;
          }
          
          .hero-title {
            font-size: 3.5rem;
            font-weight: 700;
            margin-bottom: 1.5rem;
            background: linear-gradient(45deg, #fff, #fbb034);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          }
          
          .hero-subtitle {
            font-size: 1.25rem;
            margin-bottom: 2rem;
            opacity: 0.9;
          }
          
          .hero-buttons {
            display: flex;
            gap: 1rem;
            flex-wrap: wrap;
          }
          
          .btn-hero {
            padding: 12px 30px;
            border-radius: 50px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 1px;
            transition: all 0.3s ease;
            border: none;
          }
          
          .btn-primary-hero {
            background: linear-gradient(45deg, #fbb034, #ff6b35);
            color: white;
            box-shadow: 0 4px 15px rgba(251, 176, 52, 0.4);
          }
          
          .btn-primary-hero:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(251, 176, 52, 0.6);
            color: white;
          }
          
          .btn-outline-hero {
            background: transparent;
            color: white;
            border: 2px solid white;
          }
          
          .btn-outline-hero:hover {
            background: white;
            color: #007bff;
            transform: translateY(-2px);
          }
          
          /* Featured Products Cards */
          .featured-products .card {
            transition: all 0.3s ease;
            border: none;
            border-radius: 15px;
            overflow: hidden;
          }
          
          .featured-products .card:hover {
            transform: scale(1.05);
            box-shadow: 0 10px 25px rgba(0,0,0,0.1);
          }
          
          /* Responsive Design */
          @media (max-width: 768px) {
            .hero-title {
              font-size: 2.5rem;
            }
            
            .hero-buttons {
              flex-direction: column;
            }
            
            .btn-hero {
              width: 100%;
            }
          }

          .footer {
            background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
            color: #333;
            padding: 0;
            margin-top: 3rem;
            border-top: 1px solid #e9ecef;
          }
          .footer .container { padding-top: 2.5rem; padding-bottom: 1.5rem; }
          .footer h5 { font-weight: 700; color: #0d8bff; margin-bottom: 1rem; }
          .footer ul { padding-left: 0; }
          .footer ul li { margin-bottom: 0.5rem; }
          .footer ul li a { color: #333; text-decoration: none; transition: color 0.2s; }
          .footer ul li a:hover { color: #0d8bff; text-decoration: underline; }
          .footer .social-links a { color: #0d8bff; font-size: 1.5rem; margin-right: 1rem; transition: color 0.2s; }
          .footer .social-links a:hover { color: #fbb034; }
          .footer-bottom { border-top: 1px solid #e9ecef; margin-top: 2rem; padding-top: 1rem; text-align: center; color: #888; font-size: 0.95rem; }
          .subscribe-section {
            background: #fff;
            border-radius: 1.5rem;
            box-shadow: 0 8px 32px rgba(13,139,255,0.08);
            padding: 2.5rem 2rem 2rem 2rem;
            margin-bottom: 2.5rem;
            margin-top: 2.5rem;
            text-align: center;
            position: relative;
            overflow: hidden;
            border: 1.5px solid #e9ecef;
            max-width: 600px;
            margin-left: auto;
            margin-right: auto;
          }
          .subscribe-section::before {
            content: '';
            position: absolute;
            top: 0; left: 0; right: 0; height: 8px;
            background: linear-gradient(90deg, #0d8bff 0%, #fbb034 100%);
            border-radius: 1.5rem 1.5rem 0 0;
          }
          .subscribe-section h3 {
            font-weight: 700;
            margin-bottom: 0.5rem;
            color: #0d8bff;
            letter-spacing: 0.5px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.5rem;
          }
          .subscribe-section h3 .bi-envelope-paper {
            font-size: 1.7rem;
            color: #fbb034;
            vertical-align: middle;
          }
          .subscribe-section p {
            opacity: 0.95;
            margin-bottom: 1.5rem;
            color: #444;
          }
          .subscribe-form {
            max-width: 420px;
            margin: 0 auto;
            display: flex;
            gap: 0.5rem;
            background: #f8f9fa;
            border-radius: 2rem;
            box-shadow: 0 2px 8px rgba(13,139,255,0.04);
            padding: 0.25rem;
          }
          .subscribe-form input[type="email"] {
            border-radius: 2rem 0 0 2rem;
            border: none;
            padding: 1rem 1.25rem;
            font-size: 1.08rem;
            outline: none;
            flex: 1;
            background: transparent;
            color: #222;
          }
          .subscribe-form input[type="email"]::placeholder {
            color: #aaa;
            font-weight: 500;
          }
          .subscribe-form button {
            border-radius: 0 2rem 2rem 0;
            border: none;
            background: linear-gradient(90deg, #0d8bff 60%, #fbb034 100%);
            color: #fff;
            font-weight: 600;
            padding: 0 2rem;
            font-size: 1.08rem;
            transition: background 0.2s, color 0.2s;
            box-shadow: 0 2px 8px rgba(13,139,255,0.08);
            display: flex;
            align-items: center;
            gap: 0.5rem;
          }
          .subscribe-form button:hover {
            background: linear-gradient(90deg, #fbb034 0%, #0d8bff 100%);
            color: #fff;
          }
          .subscribe-status {
            margin-top: 1.2rem;
            font-size: 1rem;
            font-weight: 500;
            display: inline-block;
            border-radius: 8px;
            padding: 0.5rem 1.2rem;
          }
          .subscribe-status.success { color: #fff; background: #28a745; }
          .subscribe-status.error { color: #fff; background: #dc3545; }
          @media (max-width: 600px) {
            .subscribe-section { padding: 2rem 0.5rem 1.5rem 0.5rem; }
            .subscribe-form { flex-direction: column; gap: 0.5rem; padding: 0.5rem; }
            .subscribe-form input[type="email"], .subscribe-form button { border-radius: 2rem !important; width: 100%; }
            .subscribe-form button { padding: 0.75rem 0; }
          }

          .bg-gradient-light {
            background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
          }
          
          .offer-card {
            transition: all 0.3s ease;
            border-radius: 15px;
            overflow: hidden;
          }
          
          .offer-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 15px 35px rgba(0,0,0,0.1) !important;
          }
          
          .offer-badge .badge {
            border-radius: 25px;
            font-weight: 600;
            letter-spacing: 0.5px;
          }
          
          .offer-code code {
            background: linear-gradient(45deg, #0d8bff, #0056b3);
            color: white;
            padding: 0.5rem 1rem;
            border-radius: 8px;
            font-size: 1.1rem;
            letter-spacing: 1px;
          }
          
          .special-offers {
            position: relative;
          }
          
          .special-offers::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 4px;
            background: linear-gradient(45deg, #0d8bff, #fbb034, #ff6b35);
          }
        `
      }} />

      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6 hero-content">
              <h1 className="hero-title">Welcome to WISHU</h1>
              <p className="hero-subtitle">Discover amazing products at unbeatable prices. Shop the latest trends in fashion, electronics, home decor, and more.</p>
              <div className="hero-buttons">
                <Link to="/products" className="btn btn-hero btn-primary-hero">
                  Shop Now
                </Link>
                <Link to="/about" className="btn btn-hero btn-outline-hero">
                  Learn More
                </Link>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="row g-3">
                {featuredProducts.slice(0, 4).map((product, index) => (
                  <div key={product._id} className="col-6">
                    <div className="card border-0 bg-white bg-opacity-20 backdrop-blur">
                      <img 
                        src={getImageSrc(product)} 
                        className="card-img-top" 
                        alt={product.name}
                        style={{ height: '120px', objectFit: 'cover' }}
                        onError={(e) => {
                          e.target.src = '/placeholder-image.jpg';
                        }}
                      />
                      <div className="card-body p-2">
                        <h6 className="card-title text-white small mb-1">{product.name}</h6>
                        <p className="card-text text-white-50 small mb-0">₹{product.price.toLocaleString('en-IN')}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="categories py-5">
        <div className="container">
          <h2 className="text-center mb-5">Shop by Category</h2>
          <div className="row g-4">
            {[
              { name: 'Electronics', icon: '📱', color: 'primary', link: '/products?category=Electronics' },
              { name: 'Clothing', icon: '👕', color: 'success', link: '/products?category=Clothing' },
              { name: 'Home & Garden', icon: '🏠', color: 'warning', link: '/products?category=Home & Garden' },
              { name: 'Sports', icon: '⚽', color: 'danger', link: '/products?category=Sports' },
              { name: 'Books', icon: '📚', color: 'info', link: '/products?category=Books' },
              { name: 'Beauty', icon: '💄', color: 'secondary', link: '/products?category=Beauty' }
            ].map((category, index) => (
              <div key={index} className="col-md-4 col-lg-2">
                <Link to={category.link} className="text-decoration-none">
                  <div className={`card border-0 bg-${category.color} bg-opacity-10 text-center h-100 category-card`}>
                    <div className="card-body py-4">
                      <div className="display-6 mb-3">{category.icon}</div>
                      <h6 className="card-title text-dark">{category.name}</h6>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="featured-products py-5 bg-light">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>Featured Products</h2>
            <Link to="/products" className="btn btn-outline-primary">
              View All Products
            </Link>
          </div>
          <div className="row g-4">
            {products.slice(0, 4).map((product) => (
              <div key={product._id} className="col-md-6 col-lg-3">
                <div className="card h-100 product-card border-0 shadow-sm">
                  <div className="position-relative">
                    <img 
                      src={getImageSrc(product)} 
                      className="card-img-top" 
                      alt={product.name}
                      style={{ height: '120px', objectFit: 'cover' }}
                      onError={(e) => {
                        e.target.src = '/placeholder-image.jpg';
                      }}
                    />
                    {product.originalPrice && product.originalPrice > product.price && (
                      <span className="badge bg-danger position-absolute top-0 end-0 m-2">
                        {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                      </span>
                    )}
                  </div>
                  <div className="card-body d-flex flex-column">
                    <h6 className="card-title">{product.name}</h6>
                    <p className="card-text text-muted small">{product.description.substring(0, 60)}...</p>
                    <div className="mt-auto">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="fw-bold text-primary">₹{product.price.toLocaleString('en-IN')}</span>
                        {product.originalPrice && product.originalPrice > product.price && (
                          <span className="text-muted text-decoration-line-through">₹{product.originalPrice.toLocaleString('en-IN')}</span>
                        )}
                      </div>
                      <div className="d-flex gap-2">
                        <button className="btn btn-primary btn-sm flex-fill">
                          Add to Cart
                        </button>
                        <button className="btn btn-outline-secondary btn-sm">
                          <i className="bi bi-heart"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Special Offers Section */}
      {offers.length > 0 && (
        <section className="special-offers py-5 bg-gradient-light">
          <div className="container">
            <div className="text-center mb-5">
              <h2 className="fw-bold mb-2">🎉 Special Offers</h2>
              <p className="text-muted">Limited time deals - Don't miss out!</p>
            </div>
            <div className="row g-4">
              {offers.slice(0, 6).map((offer) => (
                <div key={offer._id} className="col-md-6 col-lg-4">
                  <div className="card h-100 offer-card border-0 shadow-lg">
                    <div className="card-body text-center p-4">
                      <div className="offer-badge mb-3">
                        <span className={`badge fs-6 px-3 py-2 ${
                          offer.type === 'percentage' ? 'bg-danger' :
                          offer.type === 'fixed' ? 'bg-success' :
                          offer.type === 'buy_one_get_one' ? 'bg-warning text-dark' :
                          offer.type === 'free_shipping' ? 'bg-info' : 'bg-primary'
                        }`}>
                          {offer.type === 'percentage' ? `${offer.value}% OFF` : 
                           offer.type === 'fixed' ? `₹${offer.value.toLocaleString('en-IN')} OFF` :
                           offer.type === 'buy_one_get_one' ? 'BUY 2 GET 1 FREE' :
                           offer.type === 'free_shipping' ? 'FREE SHIPPING' : 'SPECIAL OFFER'}
                        </span>
                      </div>
                      <h5 className="card-title mb-3 fw-bold">{offer.name}</h5>
                      <p className="card-text text-muted mb-3">{offer.description}</p>
                      <div className="offer-code mb-3">
                        <div className="bg-light border rounded p-2">
                          <small className="text-muted d-block mb-1">Use Code:</small>
                          <code className="fs-6 fw-bold text-primary">
                            {offer.code}
                          </code>
                        </div>
                      </div>
                      <div className="offer-details">
                        <div className="row text-center">
                          <div className="col-6">
                            <small className="text-muted d-block">Valid Until</small>
                            <small className="fw-bold text-danger">
                              {new Date(offer.endDate).toLocaleDateString()}
                            </small>
                          </div>
                          <div className="col-6">
                            <small className="text-muted d-block">Min. Purchase</small>
                            <small className="fw-bold">
                              ₹{offer.minPurchaseAmount.toLocaleString('en-IN')}
                            </small>
                          </div>
                        </div>
                        {offer.maxDiscountAmount > 0 && (
                          <div className="mt-2">
                            <small className="text-muted">
                              Max discount: ₹{offer.maxDiscountAmount.toLocaleString('en-IN')}
                            </small>
                          </div>
                        )}
                        <div className="mt-3">
                          <small className="text-success">
                            <i className="bi bi-check-circle me-1"></i>
                            {offer.usageLimit - offer.usedCount} uses remaining
                          </small>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {offers.length > 6 && (
              <div className="text-center mt-4">
                <Link to="/offers" className="btn btn-outline-primary">
                  View All Offers <i className="bi bi-arrow-right ms-1"></i>
                </Link>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      <section className="why-choose-us py-5">
        <div className="container">
          <h2 className="text-center mb-5">Why Choose WISHU?</h2>
          <div className="row g-4">
            <div className="col-md-3 text-center">
              <div className="feature-icon mb-3">
                <i className="bi bi-truck display-4 text-primary"></i>
              </div>
              <h5>Free Shipping</h5>
              <p className="text-muted">Free shipping on orders over ₹5,000</p>
            </div>
            <div className="col-md-3 text-center">
              <div className="feature-icon mb-3">
                <i className="bi bi-shield-check display-4 text-success"></i>
              </div>
              <h5>Secure Payment</h5>
              <p className="text-muted">100% secure payment processing</p>
            </div>
            <div className="col-md-3 text-center">
              <div className="feature-icon mb-3">
                <i className="bi bi-arrow-clockwise display-4 text-warning"></i>
              </div>
              <h5>Easy Returns</h5>
              <p className="text-muted">30-day return policy</p>
            </div>
            <div className="col-md-3 text-center">
              <div className="feature-icon mb-3">
                <i className="bi bi-headset display-4 text-info"></i>
              </div>
              <h5>24/7 Support</h5>
              <p className="text-muted">Round the clock customer support</p>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Subscribe Section */}
      <section className="subscribe-section container">
        <h3><i className="bi bi-envelope-paper"></i> Subscribe to our Newsletter</h3>
        <p>Get the latest updates, offers, and exclusive deals straight to your inbox.</p>
        <form className="subscribe-form" onSubmit={handleSubscribe}>
          <input
            type="email"
            placeholder="Enter your email"
            value={subscriberEmail}
            onChange={e => setSubscriberEmail(e.target.value)}
            required
          />
          <button type="submit">
            <i className="bi bi-send-fill"></i> Subscribe
          </button>
        </form>
        {subscribeStatus.message && (
          <div className={`subscribe-status ${subscribeStatus.type}`}>{subscribeStatus.message}</div>
        )}
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="row">
            <div className="col-md-4">
              <h5>About Us</h5>
              <p>We are passionate about providing the best shopping experience. Our mission is to make shopping easy and enjoyable for everyone.</p>
            </div>
            <div className="col-md-4">
              <h5>Quick Links</h5>
              <ul className="list-unstyled">
                <li><Link to="/">Home</Link></li>
                <li><Link to="/products">Products</Link></li>
                <li><Link to="/about">About</Link></li>
                <li><Link to="/contact">Contact</Link></li>
              </ul>
            </div>
            <div className="col-md-4">
              <h5>Contact Us</h5>
              <p>Email: info@wishu.com</p>
              <p>Phone: +1 (555) 123-4567</p>
              <div className="social-links">
                <a href="#" target="_blank" rel="noopener noreferrer"><i className="bi bi-facebook"></i></a>
                <a href="#" target="_blank" rel="noopener noreferrer"><i className="bi bi-twitter"></i></a>
                <a href="#" target="_blank" rel="noopener noreferrer"><i className="bi bi-instagram"></i></a>
                <a href="#" target="_blank" rel="noopener noreferrer"><i className="bi bi-linkedin"></i></a>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; {new Date().getFullYear()} WISHU. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home; 