import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem('wishu_user');
    if (stored) {
      setUser(JSON.parse(stored));
    } else {
      navigate('/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('wishu_user');
    localStorage.removeItem('wishu_avatar');
    navigate('/login');
  };

  if (!user) return null;

  return (
    <div className="d-flex min-vh-100 align-items-center justify-content-center bg-light">
      <div className="card shadow p-4 fade-in" style={{ maxWidth: 350, width: '100%', borderRadius: 16 }}>
        <div className="text-center mb-3">
          <img
            src={user.avatar || 'https://ui-avatars.com/api/?name=User'}
            alt="Profile"
            style={{ width: 90, height: 90, borderRadius: '50%', objectFit: 'cover', border: '2px solid #007bff' }}
          />
        </div>
        <h4 className="text-center mb-2 poppins" style={{ color: '#007bff' }}>Your Profile</h4>
        <div className="mb-3 text-center poppins">
          <strong>Name:</strong>
          <div>{user.name || 'N/A'}</div>
        </div>
        <div className="mb-3 text-center poppins">
          <strong>Email:</strong>
          <div>{user.email}</div>
        </div>
        <div className="mb-3 text-center poppins">
          <strong>Phone:</strong>
          <div>{user.phone || '+91-XXXXXXXXXX'}</div>
        </div>
        <button className="btn btn-danger w-100 poppins" onClick={handleLogout}>Logout</button>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
          .poppins { font-family: 'Poppins', sans-serif !important; }
          .fade-in { animation: fadeIn 0.7s cubic-bezier(0.4,0,0.2,1); }
          @keyframes fadeIn { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
        `}</style>
      </div>
    </div>
  );
};

export default Profile; 