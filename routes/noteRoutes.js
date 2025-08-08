const express = require('express');
const {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  archiveNote,
  restoreNote,
  deleteNote,
  clearArchive
} = require('../controllers/noteController');
const protect = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/').post(createNote).get(getNotes);
router.route('/:id').get(getNoteById).put(updateNote).delete(deleteNote);

router.put('/:id/archive', archiveNote);
router.put('/:id/restore', restoreNote);

router.delete('/clear/archive', clearArchive);

module.exports = router;
