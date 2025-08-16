import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';

const Checkout = () => {
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', phone: '', address: '', city: '', state: '', zipCode: '',
    cardNumber: '', expiryDate: '', cvv: ''
  });
  const [formTouched, setFormTouched] = useState({});
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    const token = localStorage.getItem('wishu_token');
    if (!token) return navigate('/login');
    try {
      const res = await axios.get('/api/cart', { headers: { Authorization: `Bearer ${token}` } });
      setCartItems(res.data.cart || []);
    } catch {
      setCartItems([]);
    }
    setLoading(false);
  };

  const subtotal = cartItems.reduce((sum, item) => sum + ((item.product?.price || 0) * item.quantity), 0);
  const shipping = subtotal > 5000 ? 0 : 200;
  const total = subtotal + shipping;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  const handleBlur = (e) => {
    setFormTouched(prev => ({ ...prev, [e.target.name]: true }));
  };

  const validate = () => {
    const errors = {};
    if (!formData.firstName) errors.firstName = true;
    if (!formData.lastName) errors.lastName = true;
    if (!formData.email) errors.email = true;
    if (!formData.phone) errors.phone = true;
    if (!formData.address) errors.address = true;
    if (!formData.city) errors.city = true;
    if (!formData.state) errors.state = true;
    if (!formData.zipCode) errors.zipCode = true;
    if (!formData.cardNumber) errors.cardNumber = true;
    if (!formData.expiryDate) errors.expiryDate = true;
    if (!formData.cvv) errors.cvv = true;
    return errors;
  };
  const errors = validate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormTouched({
      firstName: true, lastName: true, email: true, phone: true, address: true, city: true, state: true, zipCode: true,
      cardNumber: true, expiryDate: true, cvv: true
    });
    if (Object.keys(errors).length > 0) return;
    
    setSubmitting(true);
    const token = localStorage.getItem('wishu_token');
    if (!token) return navigate('/login');
    
    try {
      // Prepare shipping address
      const shippingAddress = {
        fullName: `${formData.firstName} ${formData.lastName}`,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        pincode: formData.zipCode,
        country: 'India'
      };

      // Submit order to backend
      const response = await axios.post('/api/orders', {
        shippingAddress,
        notes: `Payment Method: Cash on Delivery`
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        alert('Order placed successfully!');
        navigate('/orders');
      } else {
        alert('Failed to place order. Please try again.');
      }
    } catch (error) {
      console.error('Order submission error:', error);
      if (error.response?.status === 401) {
        alert('Session expired. Please login again.');
        navigate('/login');
      } else if (error.response?.data?.error) {
        // Show detailed error message for debugging
        const errorMsg = error.response.data.details || error.response.data.error;
        alert(`Order failed: ${errorMsg}`);
        console.error('Detailed error:', error.response.data);
      } else {
        alert('Failed to place order. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="checkout-page bg-light min-vh-100" style={{ fontFamily: 'Poppins, sans-serif' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
        .checkout-card { border-radius: 1.25rem; box-shadow: 0 2px 16px rgba(13,139,255,0.07); }
        .sticky-summary { position: sticky; top: 2rem; }
        .place-order-btn { background: #0d8bff; border: none; border-radius: 2rem; font-weight: 600; font-size: 1.1rem; transition: all 0.2s; box-shadow: 0 2px 8px rgba(13,139,255,0.08); }
        .place-order-btn:hover, .place-order-btn:focus { background: #fbb034; color: #fff; transform: scale(1.03); box-shadow: 0 4px 16px rgba(251,176,52,0.15); }
        .checkout-label { font-weight: 500; color: #0d8bff; }
        .checkout-summary-title { font-weight: 700; color: #0d8bff; }
        .checkout-summary-total { font-size: 1.3rem; font-weight: 700; color: #0d8bff; }
        .checkout-summary-sub { color: #888; font-size: 1rem; }
        .checkout-product-img { width: 56px; height: 56px; object-fit: cover; border-radius: 0.75rem; border: 1.5px solid #e9ecef; }
        .checkout-product-name { font-weight: 500; }
        .checkout-product-qty { color: #888; font-size: 0.98rem; }
        @media (max-width: 991px) { .sticky-summary { position: static !important; top: auto !important; } }
        @media (max-width: 767px) { .checkout-card { border-radius: 1rem; } }
      `}</style>
      <div className="container py-5">
        <h1 className="mb-4 fw-bold text-center" style={{ color: '#0d8bff' }}>Checkout</h1>
        <div className="row g-4">
          {/* Left: Shipping Form */}
          <div className="col-lg-7">
            <div className="card checkout-card p-4 mb-4 bg-white shadow-sm">
              <h3 className="mb-3 fw-bold" style={{ color: '#0d8bff' }}>Shipping Address</h3>
              <form onSubmit={handleSubmit} noValidate>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label checkout-label">First Name</label>
                    <input type="text" className={`form-control rounded ${formTouched.firstName && errors.firstName ? 'is-invalid' : formTouched.firstName ? 'is-valid' : ''}`} name="firstName" placeholder="Enter your first name" value={formData.firstName} onChange={handleInputChange} onBlur={handleBlur} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label checkout-label">Last Name</label>
                    <input type="text" className={`form-control rounded ${formTouched.lastName && errors.lastName ? 'is-invalid' : formTouched.lastName ? 'is-valid' : ''}`} name="lastName" placeholder="Enter your last name" value={formData.lastName} onChange={handleInputChange} onBlur={handleBlur} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label checkout-label">Email</label>
                    <input type="email" className={`form-control rounded ${formTouched.email && errors.email ? 'is-invalid' : formTouched.email ? 'is-valid' : ''}`} name="email" placeholder="Enter your email" value={formData.email} onChange={handleInputChange} onBlur={handleBlur} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label checkout-label">Phone</label>
                    <input type="tel" className={`form-control rounded ${formTouched.phone && errors.phone ? 'is-invalid' : formTouched.phone ? 'is-valid' : ''}`} name="phone" placeholder="Enter your phone number" value={formData.phone} onChange={handleInputChange} onBlur={handleBlur} required />
                  </div>
                  <div className="col-12">
                    <label className="form-label checkout-label">Address</label>
                    <input type="text" className={`form-control rounded ${formTouched.address && errors.address ? 'is-invalid' : formTouched.address ? 'is-valid' : ''}`} name="address" placeholder="Enter your address" value={formData.address} onChange={handleInputChange} onBlur={handleBlur} required />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label checkout-label">City</label>
                    <input type="text" className={`form-control rounded ${formTouched.city && errors.city ? 'is-invalid' : formTouched.city ? 'is-valid' : ''}`} name="city" placeholder="Enter your city" value={formData.city} onChange={handleInputChange} onBlur={handleBlur} required />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label checkout-label">State</label>
                    <input type="text" className={`form-control rounded ${formTouched.state && errors.state ? 'is-invalid' : formTouched.state ? 'is-valid' : ''}`} name="state" placeholder="Enter your state" value={formData.state} onChange={handleInputChange} onBlur={handleBlur} required />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label checkout-label">ZIP Code</label>
                    <input type="text" className={`form-control rounded ${formTouched.zipCode && errors.zipCode ? 'is-invalid' : formTouched.zipCode ? 'is-valid' : ''}`} name="zipCode" placeholder="Enter your ZIP code" value={formData.zipCode} onChange={handleInputChange} onBlur={handleBlur} required />
                  </div>
                </div>
                <hr className="my-4" />
                <h3 className="mb-3 fw-bold" style={{ color: '#0d8bff' }}>Payment Information</h3>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label checkout-label">Card Number</label>
                    <input type="text" className={`form-control rounded ${formTouched.cardNumber && errors.cardNumber ? 'is-invalid' : formTouched.cardNumber ? 'is-valid' : ''}`} name="cardNumber" placeholder="1234 5678 9012 3456" value={formData.cardNumber} onChange={handleInputChange} onBlur={handleBlur} required />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label checkout-label">Expiry Date</label>
                    <input type="text" className={`form-control rounded ${formTouched.expiryDate && errors.expiryDate ? 'is-invalid' : formTouched.expiryDate ? 'is-valid' : ''}`} name="expiryDate" placeholder="MM/YY" value={formData.expiryDate} onChange={handleInputChange} onBlur={handleBlur} required />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label checkout-label">CVV</label>
                    <input type="text" className={`form-control rounded ${formTouched.cvv && errors.cvv ? 'is-invalid' : formTouched.cvv ? 'is-valid' : ''}`} name="cvv" placeholder="123" value={formData.cvv} onChange={handleInputChange} onBlur={handleBlur} required />
                  </div>
                </div>
                <div className="d-grid mt-4">
                  <button type="submit" className="btn place-order-btn py-3" disabled={submitting}>
                    {submitting ? 'Placing Order...' : 'Place Order'}
                  </button>
                </div>
              </form>
            </div>
          </div>
          {/* Right: Order Summary */}
          <div className="col-lg-5">
            <div className="card checkout-card p-4 bg-white shadow-sm sticky-summary">
              <h4 className="mb-3 checkout-summary-title">Order Summary</h4>
              {cartItems.length === 0 ? (
                <div className="text-center text-muted py-5">No items in cart.</div>
              ) : (
                <ul className="list-group list-group-flush mb-3">
                  {cartItems.map((item, idx) => (
                    <li key={item.product?._id || idx} className="list-group-item d-flex align-items-center border-0 px-0 pb-2">
                      <img src={item.product?.images?.[0] || '/placeholder-image.jpg'} alt={item.product?.name} className="checkout-product-img me-3" onError={e => { e.target.src = '/placeholder-image.jpg'; }} />
                      <div className="flex-grow-1">
                        <div className="checkout-product-name">{item.product?.name}</div>
                        <div className="checkout-product-qty">Qty: {item.quantity}</div>
                      </div>
                      <div className="fw-bold text-end" style={{ color: '#0d8bff' }}>
                        ₹{(item.product?.price || 0).toLocaleString('en-IN')}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <div className="d-flex justify-content-between checkout-summary-sub mb-2">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="d-flex justify-content-between checkout-summary-sub mb-2">
                <span>Shipping</span>
                <span>{shipping === 0 ? 'FREE' : `₹${shipping.toLocaleString('en-IN')}`}</span>
              </div>
              <hr />
              <div className="d-flex justify-content-between checkout-summary-total mb-3">
                <span>Total</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
              <div className="d-grid">
                <button className="btn place-order-btn py-3" type="button" onClick={handleSubmit} disabled={submitting}>
                  {submitting ? 'Placing Order...' : 'Place Order'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout; 