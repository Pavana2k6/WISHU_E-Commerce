import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

export const CartWishlistContext = createContext({
  cart: [],
  wishlist: [],
  cartCount: 0,
  wishlistCount: 0,
  addToCart: () => {},
  removeFromCart: () => {},
  updateCartQuantity: () => {},
  addToWishlist: () => {},
  removeFromWishlist: () => {},
  setCartCount: () => {},
  setWishlistCount: () => {},
});

// Custom hook to use cart/wishlist context
export const useCartWishlist = () => {
  const context = useContext(CartWishlistContext);
  if (!context) {
    throw new Error('useCartWishlist must be used within a CartWishlistProvider');
  }
  return context;
};

export const CartWishlistProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);

  // Load cart and wishlist from localStorage on mount
  useEffect(() => {
    const storedCart = localStorage.getItem('wishu_cart');
    const storedWishlist = localStorage.getItem('wishu_wishlist');
    
    if (storedCart) {
      try {
        setCart(JSON.parse(storedCart));
      } catch (error) {
        console.error('Error parsing stored cart:', error);
      }
    }
    
    if (storedWishlist) {
      try {
        setWishlist(JSON.parse(storedWishlist));
      } catch (error) {
        console.error('Error parsing stored wishlist:', error);
      }
    }
  }, []);

  // Update counts when cart/wishlist changes
  useEffect(() => {
    setCartCount(cart.length);
    setWishlistCount(wishlist.length);
  }, [cart, wishlist]);

  const addToCart = async (productId, quantity = 1) => {
    try {
      const token = localStorage.getItem('wishu_token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await axios.post('/api/cart', 
        { productId, quantity }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        // Update local cart state
        const existingItem = cart.find(item => item.product === productId);
        if (existingItem) {
          setCart(cart.map(item => 
            item.product === productId 
              ? { ...item, quantity: item.quantity + quantity }
              : item
          ));
        } else {
          setCart([...cart, { product: productId, quantity }]);
        }
        
        // Update localStorage
        localStorage.setItem('wishu_cart', JSON.stringify(cart));
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      throw error;
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const token = localStorage.getItem('wishu_token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await axios.delete(`/api/cart/${productId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setCart(cart.filter(item => item.product !== productId));
        localStorage.setItem('wishu_cart', JSON.stringify(cart));
      }
    } catch (error) {
      console.error('Error removing from cart:', error);
      throw error;
    }
  };

  const updateCartQuantity = async (productId, quantity) => {
    try {
      const token = localStorage.getItem('wishu_token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await axios.put(`/api/cart/${productId}`, 
        { quantity }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setCart(cart.map(item => 
          item.product === productId 
            ? { ...item, quantity }
            : item
        ));
        localStorage.setItem('wishu_cart', JSON.stringify(cart));
      }
    } catch (error) {
      console.error('Error updating cart quantity:', error);
      throw error;
    }
  };

  const addToWishlist = async (productId) => {
    try {
      const token = localStorage.getItem('wishu_token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await axios.post('/api/wishlist', 
        { productId }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        if (!wishlist.find(item => item.product === productId)) {
          setWishlist([...wishlist, { product: productId }]);
          localStorage.setItem('wishu_wishlist', JSON.stringify(wishlist));
        }
      }
    } catch (error) {
      console.error('Error adding to wishlist:', error);
      throw error;
    }
  };

  const removeFromWishlist = async (productId) => {
    try {
      const token = localStorage.getItem('wishu_token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await axios.delete(`/api/wishlist/${productId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setWishlist(wishlist.filter(item => item.product !== productId));
        localStorage.setItem('wishu_wishlist', JSON.stringify(wishlist));
      }
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      throw error;
    }
  };

  return (
    <CartWishlistContext.Provider value={{ 
      cart, 
      wishlist, 
      cartCount, 
      wishlistCount, 
      addToCart, 
      removeFromCart, 
      updateCartQuantity, 
      addToWishlist, 
      removeFromWishlist, 
      setCartCount, 
      setWishlistCount 
    }}>
      {children}
    </CartWishlistContext.Provider>
  );
}; 