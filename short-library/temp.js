// Used for the purpose of moving the data from the js into mongoDB in one quick swoop

require('dotenv').config();

// Import Mongoose and your Model
const mongoose = require('mongoose');
const Book = require('./models/Book');

// Import your existing static data
const booksData = require('./data/books');

async function dataMover() {
  try {
    // Connect directly to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB...");

    // Data insert
    await Book.insertMany(booksData);
    console.log(`Successfully added ${booksData.length} books to the database!`);


    await mongoose.disconnect();
    process.exit(0);

  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

// Run the function
dataMover();