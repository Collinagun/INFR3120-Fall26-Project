const LocalStrategy = require('passport-local').Strategy;
const User = require('../models/User');

module.exports = function(passport) {
  // Use the plugin's authenticate method
  passport.use(new LocalStrategy(User.authenticate()));

  // Use the plugin's serialize/deserialize methods
  passport.serializeUser(User.serializeUser());
  passport.deserializeUser(User.deserializeUser());
};