var express = require('express');
var router = express.Router();

const Book = require('../models/Book');
const User = require('../models/User');

const genres = {
  'fiction': 'Fiction',
  'mystery': 'Mystery',
  'romance': 'Romance',
  'science-fiction': 'Science Fiction',
  'fantasy': 'Fantasy',
  'non-fiction': 'Non-Fiction'
};

// For unauthorized return of books
function requireLogin(req, res, next) {
  if (req.user) {
    return next(); 
  }
  res.redirect('/login/login'); 
}

router.get('/', function(req, res) {
  res.render('index', { title: 'Home' });
});

router.get('/genre', function(req, res) {
  res.render('genre', { title: 'Catalogue' });
});

// Search books by title, author or genre
router.get('/search', async function(req, res) {
  const keyword = String(req.query.q || '').trim();

  if (!keyword) {
    return res.redirect('/genre');
  }

  try {
    const capSens = new RegExp(keyword, 'i');
    const filteredBooks = await Book.find({
      $or: [
        {title: capSens},
        { author: capSens },
        { genre: capSens }
      ]
    });

    res.render('books', {
    title: 'Search Results',
    genre: 'Search Results',
    books: filteredBooks
  });
  } catch (err){
    // Error block for a just in case
    console.error(err);
    res.render('books', {
    title: 'Error',
    genre: 'Search Results',
    books: [], 
    error: 'Issue with book search'
    });
  }// try/catch block end
}); // router.get end

router.get('/books/:genre', async function(req, res) {
  const genreKey = req.params.genre;
  const genreName = genres[genreKey];

  if (!genreName) {
    return res.status(404).send('Genre not found');
  }

  try {
    const filteredBooks = await Book.find({ genre: genreKey});
  
    res.render('books', {
    title: genreName + ' Books',
    genre: genreName,
    books: filteredBooks
  });
  } catch (err) {
    console.error(err);
    res.render('books', {
      title: 'Error',
      genre: genreName,
      books: [], 
      error: 'Issue with genre'
    });
  } // try/catch block end
}); // router.get end

router.get('/book/:id', async function(req, res) {

  try {

    const selectedBook = await Book.findOne({ id: Number(req.params.id) });

    if (!selectedBook) {
    return res.status(404).send('Book not found');
    }

    res.render('book', {
      title: selectedBook.title,
      book: selectedBook,
      genreName: genres[selectedBook.genre]
    });
  }  catch (err) {
    console.error(err);
    res.status(500).send('Book not found');
  } // try/catch block end
}); // router.get end

router.get('/book', function(req, res) {
  res.redirect('/genre');
});

router.get('/checkout', async function(req, res) {

  try {

    let selectedBook = null;
    
    // Checks database if book is selected, else is null
    if (req.query.bookId) {
      selectedBook = await Book.findOne({ id: Number(req.query.bookId)});
    }

    res.render('checkout', {
    title: 'Borrow Book',
    book: selectedBook
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Checkout Error');
  }  // try/catch block end
}); // router.get end

router.get('/my-books', async function(req, res, next) {

  if (!req.isAuthenticated()) {
    return res.redirect('/login/login');
  }

  try {
    const currentUser = await User.findById(req.user._id)
      .populate('borrowedBooks');

    if (!currentUser) {
      return res.redirect('/login/login');
    }

    res.render('my-books', {
      title: 'My Borrowed Books',
      books: currentUser.borrowedBooks
    });

  } catch (err) {
    next(err);
  }
});

// Process book borrowing
router.post('/checkout', async function(req, res, next) {

  if (!req.isAuthenticated()) {
    return res.redirect('/login/login');
  }

  try {
    const selectedBook = await Book.findOne({
      id: Number(req.body.bookId)
    });

    if (!selectedBook || !selectedBook.available) {
      return res.status(400).send('Book is not available');
    }

    // Add the book to the user's borrowed books
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { borrowedBooks: selectedBook._id }
    });

    // Update book availability
    selectedBook.available = false;
    await selectedBook.save();

    // Redirect to My Borrowed Books
    res.redirect('/my-books');

  } catch (err) {
    next(err);
  }
});

// Process book returning
router.post('/my-books/remove/:id', requireLogin, async function(req, res) {
  try {
    const bookId = req.params.id; // The MongoDB _id of the book
    
    // .pull() removes the specific ID from the user's borrowedBooks array
    req.user.borrowedBooks.pull(bookId);
    
    // Save the updated user to the database
    await req.user.save();
    
    const returnedBook = await Book.findById(bookId);
    if (returnedBook) {
      returnedBook.available = true;
      await returnedBook.save();
    }

    // Reload the my-books page
    res.redirect('/my-books'); 
  } catch (err) {
    console.error(err);
    res.status(500).send("Error returning book");
  }
});
module.exports = router;