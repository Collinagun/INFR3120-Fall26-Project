const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
    id: Number,
    title: String,
    author: String,
    genre: String,
    year: Number,
    description: String,
    available: Boolean
});

module.exports = mongoose.model('Book', bookSchema);