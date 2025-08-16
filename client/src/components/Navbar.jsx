import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar, Nav, Container } from 'react-bootstrap';
import logo from '../assets/logo.png';
import { CartWishlistContext } from '../context/CartWishlistContext';
import { AuthContext } from '../context/AuthContext';

const userImg = 'https://upload.wikimedia.org/wikipedia/commons/9/99/Sample_User_Icon.png';

export default function WishuNavbar() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const { cartCount, wishlistCount } = useContext(CartWishlistContext);
  const { role } = useContext(AuthContext);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search.trim())}`);
    } else {
      navigate('/products');
    }
  };

  return (
    <Navbar bg="white" expand="lg" className="shadow-sm py-2" sticky="top">
      <Container>
        {/* ✅ Clickable Logo and Brand */}
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center gap-2">
          <img
            src={logo}
            alt="Wishu Logo"
            style={{ height: 32, width: 32, objectFit: 'contain', cursor: 'pointer' }}
          />
          <span
            style={{
              fontWeight: 700,
              fontSize: 24,
              color: '#0d8bff',
              letterSpacing: 1,
              cursor: 'pointer',
              fontFamily: 'Poppins, sans-serif',
            }}
          >
            WISHU
          </span>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="wishu-navbar-nav" />
        <Navbar.Collapse id="wishu-navbar-nav">
          <Nav className="mx-auto align-items-center gap-3">
            <Nav.Link as={Link} to="/">Home</Nav.Link>
            <Nav.Link as={Link} to="/products">Products</Nav.Link>
            <Nav.Link as={Link} to="/orders">Orders</Nav.Link>
            <Nav.Link as={Link} to="/about">About</Nav.Link>
            <Nav.Link as={Link} to="/contact">Contact</Nav.Link>
          </Nav>

          {/* Search Bar */}
          <form className="d-flex mx-3 flex-grow-1" style={{ maxWidth: 400 }} onSubmit={handleSearch }>
            <div className="input-group w-100">
              <input
                type="text"
                className="form-control border-end-0 rounded-start-pill"
                placeholder="Search products..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ fontFamily: 'Poppins, sans-serif', fontSize: 16, background: '#f8f9fa' }}
              />
              <button
                className="btn btn-outline-secondary border-start-0 rounded-end-pill"
                type="submit"
                style={{ background: '#f8f9fa' }}
              >
                <i className="bi bi-search"></i>
              </button>
            </div>
          </form>

          <Nav className="align-items-center gap-3 ms-auto">
            {/* Cart and Wishlist only for normal users */}
            {role === 'user' && (
              <>
                <Nav.Link as={Link} to="/cart" className="position-relative p-0">
                  <span role="img" aria-label="cart" style={{ fontSize: 24 }}>🛒</span>
                  {cartCount > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: -6,
                        right: -10,
                        background: 'orange',
                        color: '#fff',
                        borderRadius: '50%',
                        padding: '0px 6px',
                        fontSize: 12,
                        fontWeight: 600
                      }}
                    >{cartCount}</span>
                  )}
                </Nav.Link>
                <Nav.Link as={Link} to="/wishlist" className="position-relative p-0">
                  <span role="img" aria-label="wishlist" style={{ fontSize: 24 }}>🤍</span>
                  {wishlistCount > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: -6,
                        right: -10,
                        background: 'orange',
                        color: '#fff',
                        borderRadius: '50%',
                        padding: '0px 6px',
                        fontSize: 12,
                        fontWeight: 600
                      }}
                    >{wishlistCount}</span>
                  )}
                </Nav.Link>
              </>
            )}

            {/* ✅ User Profile Image */}
            <Nav.Link as={Link} to="/profile" className="p-0 d-flex align-items-center">
              <img
                src={userImg}
                alt="User"
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid #007bff',
                  cursor: 'pointer'
                }}
              />
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
