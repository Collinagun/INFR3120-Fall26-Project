const mongoose = require('mongoose');
const passportLocalMongoose = require('passport-local-mongoose').default;

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  displayName: { type: String, required: true },
  borrowedBooks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Book' }] // Note - use for borrowed book list
});

// Adds username, password, and all login methods automatically
userSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model('User', userSchema);