import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

const About = () => {
  useEffect(() => {
    // Add scroll animations
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
        }
      });
    }, observerOptions);

    const elements = document.querySelectorAll('.animate-on-scroll');
    elements.forEach(el => observer.observe(el));

    return () => {
      elements.forEach(el => observer.unobserve(el));
    };
  }, []);

  const teamMembers = [
    {
      name: 'Sarah Johnson',
      role: 'CEO & Founder',
      image: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=300&h=300&fit=crop&crop=face',
      bio: 'Passionate about creating seamless shopping experiences.'
    },
    {
      name: 'Michael Chen',
      role: 'CTO',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&h=300&fit=crop&crop=face',
      bio: 'Leading our technology innovation and platform development.'
    },
    {
      name: 'Emily Rodriguez',
      role: 'Head of Design',
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300&h=300&fit=crop&crop=face',
      bio: 'Creating beautiful, intuitive user experiences.'
    },
    {
      name: 'David Kim',
      role: 'Head of Operations',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&crop=face',
      bio: 'Ensuring smooth operations and customer satisfaction.'
    }
  ];

  return (
    <div className="about-page">
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
          
          * {
            font-family: 'Poppins', sans-serif;
          }
          
          .about-page {
            background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
            min-height: 100vh;
          }
          
          .hero-section {
            background: linear-gradient(135deg, #007bff 0%, #0056b3 100%);
            color: white;
            padding: 80px 0;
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
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="50" cy="50" r="1" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
            opacity: 0.3;
          }
          
          .hero-content {
            position: relative;
            z-index: 2;
          }
          
          .section-title {
            font-weight: 700;
            color: #2c3e50;
            margin-bottom: 1rem;
            position: relative;
          }
          
          .section-title::after {
            content: '';
            position: absolute;
            bottom: -10px;
            left: 0;
            width: 60px;
            height: 4px;
            background: linear-gradient(45deg, #007bff, #fbb034);
            border-radius: 2px;
          }
          
          .brand-story {
            background: white;
            border-radius: 20px;
            padding: 40px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            margin: 40px 0;
          }
          
          .vision-mission {
            background: white;
            border-radius: 20px;
            padding: 40px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            margin: 40px 0;
          }
          
          .vision-card, .mission-card {
            background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
            border-radius: 15px;
            padding: 30px;
            text-align: center;
            transition: all 0.3s ease;
            border: 2px solid transparent;
          }
          
          .vision-card:hover, .mission-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 15px 40px rgba(0,0,0,0.1);
            border-color: #007bff;
          }
          
          .vision-icon, .mission-icon {
            width: 80px;
            height: 80px;
            border-radius: 50%;
            background: linear-gradient(45deg, #007bff, #fbb034);
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 20px;
            color: white;
            font-size: 2rem;
          }
          
          .team-section {
            background: white;
            border-radius: 20px;
            padding: 40px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            margin: 40px 0;
          }
          
          .team-member {
            text-align: center;
            margin-bottom: 30px;
            transition: all 0.3s ease;
          }
          
          .team-member:hover {
            transform: translateY(-5px);
          }
          
          .team-member img {
            width: 150px;
            height: 150px;
            border-radius: 50%;
            object-fit: cover;
            border: 4px solid #007bff;
            margin-bottom: 15px;
            transition: all 0.3s ease;
          }
          
          .team-member:hover img {
            border-color: #fbb034;
            transform: scale(1.05);
          }
          
          .team-member h5 {
            color: #2c3e50;
            font-weight: 600;
            margin-bottom: 5px;
          }
          
          .team-member .role {
            color: #007bff;
            font-weight: 500;
            margin-bottom: 10px;
          }
          
          .team-member .bio {
            color: #6c757d;
            font-size: 0.9rem;
            line-height: 1.5;
          }
          
          .animate-on-scroll {
            opacity: 0;
            transform: translateY(30px);
            transition: all 0.6s ease;
          }
          
          .animate-on-scroll.animate-in {
            opacity: 1;
            transform: translateY(0);
          }
          
          .stats-section {
            background: linear-gradient(135deg, #007bff 0%, #0056b3 100%);
            color: white;
            padding: 60px 0;
            margin: 40px 0;
          }
          
          .stat-item {
            text-align: center;
            padding: 20px;
          }
          
          .stat-number {
            font-size: 3rem;
            font-weight: 700;
            color: #fbb034;
            margin-bottom: 10px;
          }
          
          .stat-label {
            font-size: 1.1rem;
            font-weight: 500;
          }
          
          @media (max-width: 768px) {
            .hero-section {
              padding: 60px 0;
            }
            
            .brand-story, .vision-mission, .team-section {
              padding: 30px 20px;
              margin: 20px 0;
            }
            
            .stat-number {
              font-size: 2.5rem;
            }
          }
        `}
      </style>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="row">
            <div className="col-lg-8 mx-auto text-center hero-content">
              <h1 className="display-4 fw-bold mb-4 animate-on-scroll">
                About <span className="text-warning">WISHU</span>
              </h1>
              <p className="lead mb-0 animate-on-scroll">
                Your Wishlist, Delivered
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="container py-5">
        {/* Brand Story */}
        <div className="brand-story animate-on-scroll">
          <div className="row">
            <div className="col-lg-8 mx-auto text-center">
              <h2 className="section-title">Our Story</h2>
              <p className="lead text-muted mb-4">
                WISHU was born from a simple idea: making wishlists come to life. 
                We believe everyone deserves to discover and own the products they truly desire.
              </p>
              <p className="text-muted">
                Founded in 2024, WISHU has grown from a small startup to a trusted e-commerce platform 
                serving thousands of customers worldwide. Our mission is to bridge the gap between 
                discovery and ownership, making shopping an enjoyable and fulfilling experience.
              </p>
            </div>
          </div>
        </div>

        {/* Vision & Mission */}
        <div className="vision-mission animate-on-scroll">
          <div className="row">
            <div className="col-12 text-center mb-5">
              <h2 className="section-title">Our Vision & Mission</h2>
            </div>
            <div className="col-md-6 mb-4">
              <div className="vision-card h-100">
                <div className="vision-icon">
                  👁️
                </div>
                <h4 className="fw-bold mb-3">Our Vision</h4>
                <p className="text-muted">
                  To become the world's most customer-centric e-commerce platform, 
                  where every wish becomes a reality and every shopping experience 
                  is personalized and delightful.
                </p>
              </div>
            </div>
            <div className="col-md-6 mb-4">
              <div className="mission-card h-100">
                <div className="mission-icon">
                  🎯
                </div>
                <h4 className="fw-bold mb-3">Our Mission</h4>
                <p className="text-muted">
                  To provide seamless, secure, and enjoyable shopping experiences 
                  by offering quality products, exceptional customer service, and 
                  innovative technology solutions.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="stats-section animate-on-scroll">
          <div className="container">
            <div className="row">
              <div className="col-md-3 col-6 mb-4">
                <div className="stat-item">
                  <div className="stat-number">10K+</div>
                  <div className="stat-label">Happy Customers</div>
                </div>
              </div>
              <div className="col-md-3 col-6 mb-4">
                <div className="stat-item">
                  <div className="stat-number">500+</div>
                  <div className="stat-label">Products</div>
                </div>
              </div>
              <div className="col-md-3 col-6 mb-4">
                <div className="stat-item">
                  <div className="stat-number">50+</div>
                  <div className="stat-label">Brands</div>
                </div>
              </div>
              <div className="col-md-3 col-6 mb-4">
                <div className="stat-item">
                  <div className="stat-number">24/7</div>
                  <div className="stat-label">Support</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Team Section */}
        <div className="team-section animate-on-scroll">
          <div className="row">
            <div className="col-12 text-center mb-5">
              <h2 className="section-title">Meet Our Team</h2>
              <p className="text-muted">
                The passionate individuals behind WISHU's success
              </p>
            </div>
            {teamMembers.map((member, index) => (
              <div key={index} className="col-lg-3 col-md-6 mb-4">
                <div className="team-member">
                  <img src={member.image} alt={member.name} />
                  <h5>{member.name}</h5>
                  <div className="role">{member.role}</div>
                  <p className="bio">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center py-5 animate-on-scroll">
          <h3 className="fw-bold mb-4">Ready to Start Shopping?</h3>
          <p className="text-muted mb-4">
            Discover amazing products and create your own wishlist today.
          </p>
          <Link to="/products" className="btn btn-primary btn-lg px-5">
            Explore Products
          </Link>
        </div>
      </div>
    </div>
  );
};

export default About; 