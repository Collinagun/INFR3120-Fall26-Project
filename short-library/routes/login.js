const express = require('express');
const router = express.Router();
const passport = require('passport');
const User = require('../models/User');

// Register
// Get the register page (this renders your register.ejs)
router.get('/register', (req, res) => {
  res.render('register', { title: 'Register' }); 
});

// Post the register form
router.post('/register', async (req, res, next) => {
  try {
    const { username, email, displayName, password } = req.body;
    
    // Create a new user object (without the password)
    const newUser = new User({ username, email, displayName });
    
    // User.register hashes password and saves the user to MongoDB
    await User.register(newUser, password);
    
    // Automatically log the user in after they register
    req.login(newUser, (err) => {
      if (err) return next(err);
      res.redirect('/'); // Send them to the homepage
    });
  } catch (err) {
    // If there's an error (like username taken), flash it and reload the page
    req.flash('error', err.message); 
    res.redirect('/login/register');
  }
});

// Login
// Get the login page
router.get('/login', (req, res) => {
  res.render('login', { title: 'Login' });
});

// Post the login form
router.post('/login', passport.authenticate('local', {
  successRedirect: '/',             // Go home on success
  failureRedirect: '/login/login',   // Reload login page on failure
  failureFlash: true                // Send error message via connect-flash
}));

// Logout
router.get('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) { return next(err); }
    res.redirect('/'); // Send to home screen after logging out
  });
});

module.exports = router;