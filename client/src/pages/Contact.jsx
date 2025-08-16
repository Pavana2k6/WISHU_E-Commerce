import React, { useState, useRef } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';

const initialForm = { name: '', email: '', subject: '', message: '' };

const Contact = () => {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: '' });
  const toastRef = useRef();

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Invalid email';
    if (!form.subject.trim()) errs.subject = 'Subject is required';
    if (!form.message.trim()) errs.message = 'Message is required';
    return errs;
  };

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setLoading(true);
    try {
      await axios.post('/api/contact', form);
      setToast({ show: true, message: 'Message sent successfully!', type: 'success' });
      setForm(initialForm);
    } catch (err) {
      setToast({ show: true, message: 'Failed to send message. Please try again.', type: 'danger' });
    } finally {
      setLoading(false);
      setTimeout(() => setToast({ show: false, message: '', type: '' }), 3500);
    }
  };

  return (
    <div className="contact-page bg-light min-vh-100 py-5">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600&display=swap');
        * { font-family: 'Poppins', sans-serif; }
        .contact-header { background: linear-gradient(90deg, #007bff 60%, #fbb034 100%); color: #fff; border-radius: 1rem; }
        .contact-form { background: #fff; border-radius: 1rem; box-shadow: 0 8px 32px rgba(0,0,0,0.08); }
        .form-label { font-weight: 600; }
        .form-control:focus { border-color: #007bff; box-shadow: 0 0 0 0.2rem rgba(0,123,255,.15); }
        .btn-wishu { background: linear-gradient(90deg, #007bff 60%, #fbb034 100%); color: #fff; border: none; font-weight: 600; transition: 0.2s; }
        .btn-wishu:hover { background: linear-gradient(90deg, #0056b3 60%, #fbb034 100%); color: #fff; }
        .contact-details { background: #fff; border-radius: 1rem; box-shadow: 0 8px 32px rgba(0,0,0,0.08); }
        .contact-icon { font-size: 1.5rem; color: #007bff; margin-right: 0.75rem; }
        .social-link { color: #007bff; margin-right: 1rem; font-size: 1.3rem; transition: color 0.2s; }
        .social-link:hover { color: #fbb034; }
        .map-responsive { overflow: hidden; padding-bottom: 56.25%; position: relative; height: 0; border-radius: 1rem; }
        .map-responsive iframe { left: 0; top: 0; height: 100%; width: 100%; position: absolute; border-radius: 1rem; }
        .toast-wishu { position: fixed; top: 30px; right: 30px; z-index: 9999; min-width: 250px; }
      `}</style>
      {/* Toast Notification */}
      {toast.show && (
        <div ref={toastRef} className={`toast-wishu alert alert-${toast.type} shadow animate__animated animate__fadeInDown`}>
          {toast.message}
        </div>
      )}
      <div className="container">
        <div className="row mb-5">
          <div className="col-lg-8 mx-auto text-center contact-header p-5 mb-4 animate__animated animate__fadeInDown">
            <h1 className="display-5 fw-bold mb-2">Contact Us</h1>
            <p className="lead mb-0">We'd love to hear from you! Fill out the form below or reach us directly.</p>
          </div>
        </div>
        <div className="row g-4">
          {/* Contact Form */}
          <div className="col-lg-6 animate-on-scroll">
            <div className="contact-form p-4">
              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label className="form-label">Name</label>
                  <input type="text" className={`form-control ${errors.name ? 'is-invalid' : ''}`} name="name" value={form.name} onChange={handleChange} disabled={loading} />
                  {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                </div>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`} name="email" value={form.email} onChange={handleChange} disabled={loading} />
                  {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                </div>
                <div className="mb-3">
                  <label className="form-label">Subject</label>
                  <input type="text" className={`form-control ${errors.subject ? 'is-invalid' : ''}`} name="subject" value={form.subject} onChange={handleChange} disabled={loading} />
                  {errors.subject && <div className="invalid-feedback">{errors.subject}</div>}
                </div>
                <div className="mb-3">
                  <label className="form-label">Message</label>
                  <textarea className={`form-control ${errors.message ? 'is-invalid' : ''}`} name="message" rows="5" value={form.message} onChange={handleChange} disabled={loading}></textarea>
                  {errors.message && <div className="invalid-feedback">{errors.message}</div>}
                </div>
                <button type="submit" className="btn btn-wishu w-100" disabled={loading}>
                  {loading ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
          {/* Contact Details & Map */}
          <div className="col-lg-6 animate-on-scroll">
            <div className="contact-details p-4 mb-4">
              <h5 className="fw-bold mb-3">Contact Details</h5>
              <div className="mb-2"><span className="contact-icon bi bi-envelope"></span> support@wishu.com</div>
              <div className="mb-2"><span className="contact-icon bi bi-telephone"></span> +1 (555) 123-4567</div>
              <div className="mb-2"><span className="contact-icon bi bi-geo-alt"></span> 123 Wishu Ave, Dream City, 12345</div>
              <div className="mb-2">
                <a href="https://facebook.com" className="social-link bi bi-facebook" target="_blank" rel="noopener noreferrer"></a>
                <a href="https://twitter.com" className="social-link bi bi-twitter" target="_blank" rel="noopener noreferrer"></a>
                <a href="https://instagram.com" className="social-link bi bi-instagram" target="_blank" rel="noopener noreferrer"></a>
                <a href="https://linkedin.com" className="social-link bi bi-linkedin" target="_blank" rel="noopener noreferrer"></a>
              </div>
            </div>
            <div className="map-responsive">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3151.835434509374!2d144.9537363153169!3d-37.816279779751554!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6ad65d43f1f1f1f1%3A0x5045675218ce6e0!2sDream%20City!5e0!3m2!1sen!2sus!4v1680000000000!5m2!1sen!2sus"
                width="100%"
                height="250"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Wishu Location"
              ></iframe>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact; 