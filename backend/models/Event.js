const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title']
  },
  description: {
    type: String,
    required: [true, 'Please add a description']
  },
  date: {
    type: Date,
    required: [true, 'Please add a date']
  },
  venue: {
    type: String,
    required: [true, 'Please add a venue']
  },
  capacity: {
    type: Number,
    required: [true, 'Please add a capacity']
  },
  imageUrl: {
    type: String
  }
}, {
  timestamps: true // Automatically adds createdAt and updatedAt
});

module.exports = mongoose.model('Event', eventSchema);
