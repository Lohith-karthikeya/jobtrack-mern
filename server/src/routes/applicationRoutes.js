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
const { requireAuth } = require('../middleware/auth');
const { requireActivePlan } = require('../middleware/requireActivePlan');

const router = express.Router();

router.use(requireAuth);
router.use(requireActivePlan);

router.get('/meta', getMeta);
router.get('/stats', getStats);
router.get('/', getApplications);
router.post('/', createApplication);
router.get('/:id', validateObjectId, getApplicationById);
router.put('/:id', validateObjectId, updateApplication);
router.delete('/:id', validateObjectId, deleteApplication);

module.exports = router;
