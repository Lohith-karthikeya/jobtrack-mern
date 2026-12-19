const express = require('express');
const {
  getApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
  getStats,
  getMeta,
} = require('../controllers/applicationController');
const { validateObjectId } = require('../middleware/validateObjectId');

const router = express.Router();

router.get('/meta', getMeta);
router.get('/stats', getStats);
router.get('/', getApplications);
router.post('/', createApplication);
router.get('/:id', validateObjectId, getApplicationById);
router.put('/:id', validateObjectId, updateApplication);
router.delete('/:id', validateObjectId, deleteApplication);

module.exports = router;
