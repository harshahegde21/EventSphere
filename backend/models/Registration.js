const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  },
  studentName: {
    type: String,
    required: [true, 'Please add a student name']
  },
  email: {
    type: String,
    required: [true, 'Please add an email']
  },
  ticketNumber: {
    type: String,
    required: true,
    unique: true
  }
}, {
  timestamps: true // Automatically adds createdAt and updatedAt
});

module.exports = mongoose.model('Registration', registrationSchema);
