/**
 * Responsive Signup Page with Google Signup and Image Upload
 */
import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import airpodsImg from '../assets/airpods.jpg';
import { AuthContext } from '../context/AuthContext';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    isAdmin: false
  });
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();
  const { setUser, setRole } = useContext(AuthContext);

  // Animation on mount
  React.useEffect(() => {
    document.body.style.background = '#f8f9fa';
    return () => { document.body.style.background = ''; };
  }, []);

  const handleInputChange = (e) => {
    const { name, value, files, type, checked } = e.target;
    if (name === 'avatar' && files && files[0]) {
      setAvatar(files[0]);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(files[0]);
    } else if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
      if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (!formData.confirmPassword) newErrors.confirmPassword = 'Please confirm your password';
    else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validateForm()) return;
    setLoading(true);
    try {
      const signupData = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        isAdmin: formData.isAdmin
      };
      const res = await axios.post('/api/auth/signup', signupData, {
        headers: { 'Content-Type': 'application/json' },
        withCredentials: true
      });
      if (res.data && res.data.token) {
        localStorage.setItem('wishu_token', res.data.token);
      }
      // Save avatar to localStorage for login page preview
      if (avatarPreview) {
        localStorage.setItem('wishu_avatar', avatarPreview);
      } else {
        localStorage.removeItem('wishu_avatar');
      }
      setLoading(false);
      // Save user to context and localStorage
      const userObj = res.data.user || { email: formData.email, name: formData.name, isAdmin: formData.isAdmin };
      localStorage.setItem('wishu_user', JSON.stringify(userObj));
      setUser(userObj);
      setRole(userObj.isAdmin ? 'admin' : 'user');
      // Redirect based on user type
      if (userObj.isAdmin) {
        navigate('/admin/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      setLoading(false);
      if (err.response && err.response.data && err.response.data.message) {
        setApiError(err.response.data.message);
      } else {
        setApiError('Signup failed. Please try again.');
      }
    }
  };

  const handleGoogleSignup = () => {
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
            <h2 className="fw-bold mb-2 text-center poppins" style={{ color: '#007bff' }}>Create Your Account</h2>
            <p className="text-center text-muted mb-4 poppins">Sign up to start your wishlist journey.</p>
            {avatarPreview && (
              <div className="text-center mb-3">
                <img src={avatarPreview} alt="Avatar Preview" style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', border: '2px solid #007bff' }} />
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
              onClick={handleGoogleSignup}
              style={{ fontWeight: 500 }}
            >
              <img src="https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg" alt="Google" style={{ width: 20, height: 20 }} />
              Continue with Google
            </button>
            <div className="text-center text-secondary mb-3" style={{ fontSize: 14 }}>or</div>
            <form onSubmit={handleSubmit} autoComplete="off">
              <div className="mb-3">
                <label htmlFor="name" className="form-label poppins">Name</label>
                <input
                  type="text"
                  className={`form-control poppins ${errors.name ? 'is-invalid' : ''}`}
                  id="name"
                  name="name"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={handleInputChange}
                  autoComplete="name"
                />
                {errors.name && <div className="invalid-feedback">{errors.name}</div>}
              </div>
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
                    autoComplete="new-password"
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
              <div className="mb-3">
                <label htmlFor="confirmPassword" className="form-label poppins">Confirm Password</label>
                <div className="input-group">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    className={`form-control poppins ${errors.confirmPassword ? 'is-invalid' : ''}`}
                    id="confirmPassword"
                    name="confirmPassword"
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary border-0"
                    tabIndex={-1}
                    onClick={() => setShowConfirmPassword(v => !v)}
                    style={{ fontSize: 18 }}
                  >
                    {showConfirmPassword ? <span>&#128065;</span> : <span>&#128584;</span>}
                  </button>
                </div>
                {errors.confirmPassword && <div className="invalid-feedback d-block">{errors.confirmPassword}</div>}
              </div>
              <div className="mb-3">
                <label htmlFor="avatar" className="form-label poppins">Profile Image (optional)</label>
                <input
                  type="file"
                  className="form-control poppins"
                  id="avatar"
                  name="avatar"
                  accept="image/*"
                  onChange={handleInputChange}
                />
              </div>
              <div className="mb-3">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="isAdmin"
                    name="isAdmin"
                    checked={formData.isAdmin}
                    onChange={handleInputChange}
                  />
                  <label className="form-check-label poppins" htmlFor="isAdmin">
                    Create as Admin User
                  </label>
                </div>
                <small className="text-muted">Check this if you want to create an admin account with dashboard access.</small>
              </div>
              <button
                type="submit"
                className="btn btn-primary w-100 py-2 mt-2 poppins"
                style={{ fontWeight: 600, background: '#007bff', border: 'none', borderRadius: 8, fontSize: 18 }}
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Signup'}
              </button>
            </form>
            <div className="text-center mt-3 poppins" style={{ fontSize: 15 }}>
              Already have an account?{' '}
              <Link to="/login" className="text-decoration-none" style={{ color: '#007bff', fontWeight: 500 }}>
                Login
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

export default Signup; 