const express = require('express');
const router = express.Router();
const {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  registerForEvent,
  getEventRegistrations,
  deleteEvent,
  getAllRegistrations
} = require('../controllers/eventController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only images are allowed'));
  }
});

// Public routes
router.route('/')
  .get(getEvents)
  .post(protect, adminOnly, upload.single('image'), createEvent);

router.route('/:id')
  .get(getEvent)
  .put(protect, adminOnly, upload.single('image'), updateEvent)
  .delete(protect, adminOnly, deleteEvent);

// User must be logged in to register for an event
router.post('/:id/register', protect, registerForEvent);

// Admin can view registrations
router.get('/registrations/all', protect, adminOnly, getAllRegistrations);
router.get('/:id/registrations', protect, adminOnly, getEventRegistrations);

module.exports = router;
