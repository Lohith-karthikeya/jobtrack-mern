const Application = require('../models/Application');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { ALLOWED_STATUSES, ALLOWED_JOB_TYPES } = require('../models/Application');

// GET /api/applications
// Supports optional filters: status, search (company/role), sort
const getApplications = asyncHandler(async (req, res) => {
  const { status, search, sort = '-createdAt' } = req.query;

  const filter = {};
  if (status) {
    if (!ALLOWED_STATUSES.includes(status)) {
      throw new ApiError(400, `Invalid status. Allowed: ${ALLOWED_STATUSES.join(', ')}`);
    }
    filter.status = status;
  }

  if (search) {
    const q = String(search).trim();
    if (q) {
      filter.$or = [
        { company: { $regex: q, $options: 'i' } },
        { role: { $regex: q, $options: 'i' } },
      ];
    }
  }

  // Basic sort whitelist to avoid unexpected input
  const allowedSorts = new Set([
    '-createdAt',
    'createdAt',
    '-appliedDate',
    'appliedDate',
    'company',
    '-company',
    'status',
    '-status',
  ]);
  const sortBy = allowedSorts.has(sort) ? sort : '-createdAt';

  const applications = await Application.find(filter).sort(sortBy);
  res.json({ success: true, count: applications.length, data: applications });
});

// GET /api/applications/stats
const getStats = asyncHandler(async (req, res) => {
  const total = await Application.countDocuments();
  const byStatusAgg = await Application.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const byStatus = ALLOWED_STATUSES.reduce((acc, s) => {
    acc[s] = 0;
    return acc;
  }, {});
  byStatusAgg.forEach((item) => {
    byStatus[item._id] = item.count;
  });

  const recent = await Application.find().sort('-createdAt').limit(5);

  res.json({
    success: true,
    data: { total, byStatus, recent },
  });
});

// GET /api/applications/:id
const getApplicationById = asyncHandler(async (req, res) => {
  const app = await Application.findById(req.params.id);
  if (!app) {
    throw new ApiError(404, 'Application not found');
  }
  res.json({ success: true, data: app });
});

// POST /api/applications
const createApplication = asyncHandler(async (req, res) => {
  const payload = sanitizePayload(req.body);
  const app = await Application.create(payload);
  res.status(201).json({ success: true, data: app, message: 'Application created' });
});

// PUT /api/applications/:id
const updateApplication = asyncHandler(async (req, res) => {
  const payload = sanitizePayload(req.body);
  const app = await Application.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });
  if (!app) {
    throw new ApiError(404, 'Application not found');
  }
  res.json({ success: true, data: app, message: 'Application updated' });
});

// DELETE /api/applications/:id
const deleteApplication = asyncHandler(async (req, res) => {
  const app = await Application.findByIdAndDelete(req.params.id);
  if (!app) {
    throw new ApiError(404, 'Application not found');
  }
  res.json({ success: true, message: 'Application deleted' });
});

// GET /api/applications/meta
const getMeta = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: { statuses: ALLOWED_STATUSES, jobTypes: ALLOWED_JOB_TYPES },
  });
});

function sanitizePayload(body) {
  // Pick only allowed fields to avoid accidental mass assignment
  const allowed = ['company', 'role', 'location', 'jobType', 'status', 'appliedDate', 'link', 'notes'];
  const out = {};
  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(body, key)) {
      out[key] = body[key];
    }
  }
  return out;
}

module.exports = {
  getApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
  getStats,
  getMeta,
};
