const mongoose = require('mongoose');

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('Set MONGODB_URI before starting the Songs API.');
  }

  await mongoose.connect(uri);
}

module.exports = connectDatabase;
