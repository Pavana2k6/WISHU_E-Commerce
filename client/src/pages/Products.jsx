import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

// Import local product images
import airpods from '../assets/airpods.jpg';
import smartWatch from '../assets/smart watch.jpg';
import croppedPolo from '../assets/cropped polo.jpg';
import coffeeMaker from '../assets/coffee maker.jpg';
import toteBags from '../assets/tote bags.jpg';
import headphones from '../assets/headphones.jpg';
import cardigan from '../assets/cardigan.jpg';
import strippedSweater from '../assets/stripped sweater.jpg';
import polaroid from '../assets/polaroid.jpg';
import instax from '../assets/instax.jpg';
import makeupOrganiser from '../assets/makeup organiser.jpg';
import pinterestyWallet from '../assets/pinteresty wallet.jpg';
import cuteWallet from '../assets/cute wallet.jpg';
import capsuleUmbrella from '../assets/capsule umbrella.jpg';
import handFan from '../assets/hand fan.jpg';
import chicWatch from '../assets/chic watch.jpg';
import goldWatch from '../assets/gold watch.jpg';
import casio from '../assets/casio.jpg';
import vintageWatchCombo from '../assets/vintage watch combo.jpg';
import coffeeMakerImg from '../assets/coffee maker.jpg';
import earphone from '../assets/earphone.jpg';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State management
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [priceRange, setPriceRange] = useState([0, 50000]);
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [wishlist, setWishlist] = useState([]);

  // Fetch products from database
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log('Fetching products...');
        const response = await axios.get('/api/products');
        
        console.log('Products response:', response.data);
        
        if (response.data.success) {
          setProducts(response.data.products || []);
          console.log(`Loaded ${response.data.products?.length || 0} products`);
        } else {
          setError('Failed to load products: ' + (response.data.message || 'Unknown error'));
        }
      } catch (err) {
        console.error('Error fetching products:', err);
        setError('Failed to load products: ' + (err.response?.data?.message || err.message));
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Fetch user's wishlist
  useEffect(() => {
    const fetchWishlist = async () => {
      const token = localStorage.getItem('wishu_token');
      if (!token) return;
      
      try {
        const response = await axios.get('/api/wishlist', { 
          headers: { Authorization: `Bearer ${token}` } 
        });
        const wishlistItems = response.data.wishlist || [];
        const wishlistIds = wishlistItems.map(item => item._id || item.product?._id);
        setWishlist(wishlistIds);
      } catch (err) {
        console.error('Error fetching wishlist:', err);
        // Don't show error for wishlist fetch failure
      }
    };

    fetchWishlist();
  }, []);

  // Get unique categories from products
  const categories = useMemo(() => {
    const uniqueCategories = [...new Set(products.map(product => product.category))];
    return uniqueCategories.filter(category => category && category !== 'Other');
  }, [products]);

  // Products per page
  const productsPerPage = 12;

  // Filter and sort products
  const filteredAndSortedProducts = useMemo(() => {
    let filtered = products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (product.brand && product.brand.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(product.category);
      const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1];
      
      return matchesSearch && matchesCategory && matchesPrice;
    });

    // Sort products
    switch (sortBy) {
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'popular':
        filtered.sort((a, b) => (b.ratings?.count || 0) - (a.ratings?.count || 0));
        break;
      default:
        break;
    }

    return filtered;
  }, [products, searchTerm, selectedCategories, priceRange, sortBy]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedProducts.length / productsPerPage);
  const startIndex = (currentPage - 1) * productsPerPage;
  const endIndex = startIndex + productsPerPage;
  const currentProducts = filteredAndSortedProducts.slice(startIndex, endIndex);

  // Handle category selection
  const handleCategoryChange = (category) => {
    setSelectedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
    setCurrentPage(1);
  };

  const navigate = useNavigate();

  const showSessionExpired = () => {
    alert('Session expired, please login again.');
    navigate('/login');
  };

  // Handle wishlist toggle
  const toggleWishlist = async (productId) => {
    const token = localStorage.getItem('wishu_token');
    if (!token) {
      showSessionExpired();
      return;
    }
    try {
      await axios.post('/api/wishlist', { productId }, { headers: { Authorization: `Bearer ${token}` } });
      
      // Update local wishlist state
      setWishlist(prev => {
        if (prev.includes(productId)) {
          // Remove from wishlist
          return prev.filter(id => id !== productId);
        } else {
          // Add to wishlist
          return [...prev, productId];
        }
      });
      
      // Show feedback
      const isInWishlist = wishlist.includes(productId);
      alert(isInWishlist ? 'Removed from wishlist!' : 'Added to wishlist!');
    } catch (err) {
      if (err.response && err.response.status === 401) showSessionExpired();
      else alert('Error updating wishlist.');
    }
  };

  // Handle add to cart
  const handleAddToCart = async (product) => {
    const token = localStorage.getItem('wishu_token');
    if (!token) {
      showSessionExpired();
      return;
    }
    try {
      await axios.post('/api/cart', { productId: product._id, quantity: 1 }, { headers: { Authorization: `Bearer ${token}` } });
      alert(`${product.name} added to cart!`);
    } catch (err) {
      if (err.response && err.response.status === 401) showSessionExpired();
      else alert('Error adding to cart.');
    }
  };

  // Reset filters
  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategories([]);
    setPriceRange([0, 50000]);
    setSortBy('newest');
    setCurrentPage(1);
  };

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

  // Loading state
  if (loading) {
    return (
      <div className="products-page min-vh-100 bg-light d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 text-muted">Loading products...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="products-page min-vh-100 bg-light d-flex align-items-center justify-content-center">
        <div className="text-center">
          <i className="bi bi-exclamation-triangle display-1 text-warning"></i>
          <h4 className="mt-3 text-danger">Error Loading Products</h4>
          <p className="text-muted">{error}</p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>
            <i className="bi bi-arrow-clockwise me-2"></i>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // No products state
  if (products.length === 0) {
    return (
      <div className="products-page min-vh-100 bg-light d-flex align-items-center justify-content-center">
        <div className="text-center">
          <i className="bi bi-box display-1 text-muted"></i>
          <h4 className="mt-3 text-muted">No Products Found</h4>
          <p className="text-muted">There are no products available at the moment.</p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>
            <i className="bi bi-arrow-clockwise me-2"></i>
            Refresh
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="products-page min-vh-100 bg-light">
      {/* Header */}
      <div className="bg-white shadow-sm border-bottom">
        <div className="container py-4">
          <h1 className="text-center fw-bold text-dark mb-0" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Explore Our Products
          </h1>
        </div>
      </div>

      <div className="container py-4">
        <div className="row">
          {/* Filters Sidebar */}
          <div className="col-lg-3">
            <div className="card filter-card mb-4">
              <div className="card-header bg-white">
                <h6 className="mb-0 fw-bold">Filters</h6>
              </div>
              <div className="card-body">
                {/* Search */}
                <div className="mb-4">
                  <label className="form-label fw-semibold">Search Products</label>
                  <input
                    type="text"
                    className="form-control search-box"
                    placeholder="Search by name, category, brand..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                {/* Categories */}
                <div className="mb-4">
                  <label className="form-label fw-semibold">Categories</label>
                  <div className="d-flex flex-wrap gap-2">
                    {categories.map(category => (
                      <span
                        key={category}
                        className={`badge category-badge ${selectedCategories.includes(category) ? 'selected' : 'bg-light text-dark'}`}
                        onClick={() => handleCategoryChange(category)}
                      >
                        {category}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div className="mb-4">
                  <label className="form-label fw-semibold">Price Range</label>
                  <div className="d-flex gap-2 mb-2">
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      placeholder="Min"
                      value={priceRange[0]}
                      onChange={(e) => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])}
                    />
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      placeholder="Max"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value) || 50000])}
                    />
                  </div>
                  <div className="d-flex justify-content-between text-muted small">
                    <span>₹{priceRange[0].toLocaleString('en-IN')}</span>
                    <span>₹{priceRange[1].toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Reset Filters */}
                <button 
                  className="btn btn-outline-secondary w-100"
                  onClick={resetFilters}
                >
                  <i className="bi bi-arrow-clockwise me-2"></i>
                  Reset Filters
                </button>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="col-lg-9">
            {/* Results Info */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h5 className="mb-1">Products</h5>
                <p className="text-muted mb-0">
                  Showing {startIndex + 1}-{Math.min(endIndex, filteredAndSortedProducts.length)} of {filteredAndSortedProducts.length} products
                  {searchTerm && ` for "${searchTerm}"`}
                  {selectedCategories.length > 0 && ` in ${selectedCategories.join(', ')}`}
                </p>
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="text-muted small">Sort by:</span>
                <select 
                  className="form-select form-select-sm"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{ width: 'auto' }}
                >
                  <option value="newest">Newest</option>
                  <option value="popular">Popular</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Products Grid */}
            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4 mb-4">
              {currentProducts.map(product => (
                <div key={product._id} className="col">
                  <div className="card h-100 product-card border-0 shadow-sm">
                    <div className="position-relative">
                      <img 
                        src={getImageSrc(product)} 
                        className="card-img-top" 
                        alt={product.name}
                        style={{ height: '250px', objectFit: 'cover' }}
                        loading="lazy"
                        onError={(e) => {
                          e.target.src = '/placeholder-image.jpg';
                        }}
                      />
                      {product.originalPrice && product.originalPrice > product.price && (
                        <span className="badge bg-danger position-absolute top-0 start-0 m-2">
                          {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                        </span>
                      )}
                      <button
                        className="btn btn-sm position-absolute top-0 end-0 m-2 bg-white border-0 shadow-sm"
                        onClick={() => toggleWishlist(product._id)}
                        style={{ width: '32px', height: '32px', borderRadius: '50%' }}
                        title={wishlist.includes(product._id) ? 'Remove from wishlist' : 'Add to wishlist'}
                      >
                        <i className={`bi bi-heart${wishlist.includes(product._id) ? '-fill text-danger' : ''}`}></i>
                      </button>
                    </div>
                    <div className="card-body d-flex flex-column">
                      <div className="mb-2">
                        <span className="badge bg-secondary text-white small">{product.category}</span>
                        {product.brand && (
                          <span className="badge bg-light text-dark small ms-1">{product.brand}</span>
                        )}
                      </div>
                      <h6 className="card-title fw-semibold mb-2" style={{ fontFamily: 'Poppins, sans-serif', minHeight: '2.5rem' }}>
                        {product.name}
                      </h6>
                      <p className="card-text text-muted small mb-2" style={{ 
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        minHeight: '2.5rem'
                      }}>
                        {product.description}
                      </p>
                      <div className="d-flex align-items-center mb-2">
                        <div className="text-warning me-1">
                          {[...Array(5)].map((_, i) => (
                            <i key={i} className={`bi bi-star${i < Math.floor(product.ratings?.average || 4) ? '-fill' : ''}`}></i>
                          ))}
                        </div>
                        <small className="text-muted">({product.ratings?.count || 0})</small>
                      </div>
                      <div className="mb-2">
                        <span className="card-text text-primary fw-bold fs-5">
                          ₹{product.price.toLocaleString('en-IN')}
                        </span>
                        {product.originalPrice && product.originalPrice > product.price && (
                          <span className="text-muted text-decoration-line-through ms-2">
                            ₹{product.originalPrice.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                      <div className="mt-auto">
                        <button
                          className="btn btn-primary w-100"
                          onClick={() => handleAddToCart(product)}
                          disabled={product.stock <= 0}
                          style={{ backgroundColor: '#0d8bff', borderColor: '#0d8bff' }}
                        >
                          <i className="bi bi-cart-plus me-2"></i>
                          {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                        </button>
                        {product.stock <= 5 && product.stock > 0 && (
                          <small className="text-warning d-block mt-1">
                            <i className="bi bi-exclamation-triangle me-1"></i>
                            Only {product.stock} left!
                          </small>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <nav aria-label="Product pagination">
                <ul className="pagination justify-content-center">
                  <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                    <button 
                      className="page-link" 
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </button>
                  </li>
                  
                  {[...Array(totalPages)].map((_, index) => {
                    const pageNumber = index + 1;
                    return (
                      <li key={pageNumber} className={`page-item ${currentPage === pageNumber ? 'active' : ''}`}>
                        <button 
                          className="page-link"
                          onClick={() => setCurrentPage(pageNumber)}
                        >
                          {pageNumber}
                        </button>
                      </li>
                    );
                  })}
                  
                  <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                    <button 
                      className="page-link" 
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </button>
                  </li>
                </ul>
              </nav>
            )}

            {/* No Results */}
            {currentProducts.length === 0 && (
              <div className="text-center py-5">
                <i className="bi bi-search display-1 text-muted"></i>
                <h4 className="mt-3 text-muted">No products found</h4>
                <p className="text-muted">Try adjusting your search or filters</p>
                <button className="btn btn-primary" onClick={resetFilters}>
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .products-page {
          padding-top: 2rem;
          padding-bottom: 3rem;
        }
        
        .product-card {
          transition: transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out;
          border-radius: 12px;
          overflow: hidden;
        }
        
        .product-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1) !important;
        }
        
        .btn-primary {
          background-color: #0d8bff !important;
          border-color: #0d8bff !important;
        }
        
        .btn-primary:hover {
          background-color: #0056b3 !important;
          border-color: #0056b3 !important;
        }
        
        .form-check-input:checked {
          background-color: #0d8bff;
          border-color: #0d8bff;
        }
        
        .page-link {
          color: #0d8bff;
        }
        
        .page-item.active .page-link {
          background-color: #0d8bff;
          border-color: #0d8bff;
        }
        
        .filter-card {
          background: white;
          border-radius: 12px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          border: none;
        }
        
        .search-box {
          border-radius: 25px;
          border: 2px solid #e9ecef;
          transition: border-color 0.3s ease;
        }
        
        .search-box:focus {
          border-color: #0d8bff;
          box-shadow: 0 0 0 0.2rem rgba(13, 139, 255, 0.25);
        }
        
        .category-badge {
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .category-badge:hover {
          transform: scale(1.05);
        }
        
        .category-badge.selected {
          background-color: #0d8bff !important;
          color: white !important;
        }
        
        @media (max-width: 768px) {
          .products-page {
            padding-top: 1rem;
          }
          
          .filter-card {
            margin-bottom: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default Products; 