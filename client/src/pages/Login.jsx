import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import airpodsImg from '../assets/airpods.jpg';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState('');
  const [avatar, setAvatar] = useState(null);
  const navigate = useNavigate();
  const { setUser, setRole } = useContext(AuthContext);

  useEffect(() => {
    document.body.style.background = '#f8f9fa';
    // Load avatar from localStorage if available
    const storedAvatar = localStorage.getItem('wishu_avatar');
    if (storedAvatar) setAvatar(storedAvatar);
    return () => { document.body.style.background = ''; };
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validateForm()) return;
    try {
      const response = await axios.post('/api/auth/login', formData, { withCredentials: true });
      if (response.data.success) {
        localStorage.setItem('wishu_token', response.data.token);
        // Save user details from backend response if available
        const userObj = response.data.data || { email: formData.email, avatar: avatar || null };
        localStorage.setItem('wishu_user', JSON.stringify(userObj));
        setUser(userObj);
        setRole(userObj.isAdmin ? 'admin' : 'user');
        if (userObj.isAdmin) {
          navigate('/admin/dashboard');
        } else {
          navigate('/');
        }
      } else {
        setApiError(response.data.message || 'Login failed');
      }
    } catch (err) {
      setApiError('Login failed. Please try again.');
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = '/api/auth/google';
  };

  return (
    <div className="signup-split d-flex min-vh-100">
      {/* Left Hero Section */}
      <div className="d-none d-md-flex col-md-6 p-0 position-relative align-items-center justify-content-center bg-dark">
        <img
          src={airpodsImg}
          alt="E-commerce lifestyle"
          className="w-100 h-100 object-fit-cover hero-img"
          style={{ objectFit: 'cover', minHeight: '100vh', minWidth: '100%' }}
        />
        <div className="hero-gradient position-absolute top-0 start-0 w-100 h-100"></div>
        <div className="position-absolute w-100 text-center" style={{ top: 60 }}>
          <div className="fw-bold display-5 wishu-logo mb-2">WISHU</div>
          <div className="lead text-white-50 fw-medium poppins">Your Wishlist, Delivered.</div>
        </div>
      </div>
      {/* Mobile Hero (above form) */}
      <div className="d-md-none w-100 position-relative" style={{ height: 180 }}>
        <img
          src={airpodsImg}
          alt="E-commerce lifestyle"
          className="w-100 h-100 object-fit-cover hero-img"
          style={{ objectFit: 'cover', borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }}
        />
        <div className="hero-gradient position-absolute top-0 start-0 w-100 h-100"></div>
        <div className="position-absolute w-100 text-center" style={{ top: 30 }}>
          <div className="fw-bold fs-2 wishu-logo mb-1">WISHU</div>
          <div className="small text-white-50 poppins">Your Wishlist, Delivered.</div>
        </div>
      </div>
      {/* Right Form Section */}
      <div className="col-md-6 d-flex align-items-center justify-content-center bg-white px-3 px-md-5 py-5 flex-grow-1">
        <div className="w-100" style={{ maxWidth: 420 }}>
          <div className="fade-in">
            <h2 className="fw-bold mb-2 text-center poppins" style={{ color: '#007bff' }}>Login to Your Account</h2>
            <p className="text-center text-muted mb-4 poppins">Welcome back! Please sign in to continue.</p>
            {avatar && (
              <div className="text-center mb-3">
                <img src={avatar} alt="User Avatar" style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', border: '2px solid #007bff' }} />
              </div>
            )}
            {apiError && (
              <div className="alert alert-danger text-center py-2 mb-3 fade-in" role="alert">
                {apiError}
              </div>
            )}
            <button
              type="button"
              className="btn btn-light border d-flex align-items-center justify-content-center w-100 mb-3 gap-2 google-btn"
              onClick={handleGoogleLogin}
              style={{ fontWeight: 500 }}
            >
              <img src="https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg" alt="Google" style={{ width: 20, height: 20 }} />
              Continue with Google
            </button>
            <div className="text-center text-secondary mb-3" style={{ fontSize: 14 }}>or</div>
            <form onSubmit={handleSubmit} autoComplete="off">
              <div className="mb-3">
                <label htmlFor="email" className="form-label poppins">Email</label>
                <input
                  type="email"
                  className={`form-control poppins ${errors.email ? 'is-invalid' : ''}`}
                  id="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleInputChange}
                  autoComplete="email"
                />
                {errors.email && <div className="invalid-feedback">{errors.email}</div>}
              </div>
              <div className="mb-3">
                <label htmlFor="password" className="form-label poppins">Password</label>
                <div className="input-group">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className={`form-control poppins ${errors.password ? 'is-invalid' : ''}`}
                    id="password"
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleInputChange}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary border-0"
                    tabIndex={-1}
                    onClick={() => setShowPassword(v => !v)}
                    style={{ fontSize: 18 }}
                  >
                    {showPassword ? <span>&#128065;</span> : <span>&#128584;</span>}
                  </button>
                </div>
                {errors.password && <div className="invalid-feedback d-block">{errors.password}</div>}
              </div>
              <button
                type="submit"
                className="btn btn-primary w-100 py-2 mt-2 poppins"
                style={{ fontWeight: 600, background: '#007bff', border: 'none', borderRadius: 8, fontSize: 18 }}
              >
                Login
              </button>
            </form>
            <div className="text-center mt-3 poppins" style={{ fontSize: 15 }}>
              Don't have an account?{' '}
              <Link to="/signup" className="text-decoration-none" style={{ color: '#007bff', fontWeight: 500 }}>
                Signup
              </Link>
            </div>
          </div>
        </div>
      </div>
      {/* Custom Styles */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
        .poppins { font-family: 'Poppins', sans-serif !important; }
        .wishu-logo { color: #007bff; font-family: 'Poppins', sans-serif; letter-spacing: 2px; }
        .hero-img { filter: brightness(0.85); }
        .hero-gradient {
          background: linear-gradient(120deg, rgba(0,123,255,0.7) 0%, rgba(0,0,0,0.5) 100%);
          z-index: 2;
          pointer-events: none;
        }
        .fade-in {
          animation: fadeIn 0.7s cubic-bezier(0.4,0,0.2,1);
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .google-btn:hover {
          background: #f8f9fa !important;
          border-color: #007bff !important;
          color: #007bff !important;
        }
        .btn-primary:hover, .btn-primary:focus {
          background: #0056b3 !important;
        }
        @media (max-width: 767.98px) {
          .signup-split { flex-direction: column !important; }
          .col-md-6 { width: 100% !important; max-width: 100% !important; }
          .hero-img { border-bottom-left-radius: 32px; border-bottom-right-radius: 32px; }
        }
      `}</style>
    </div>
  );
};

export default Login; 