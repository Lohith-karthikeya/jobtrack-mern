const Application = require('../models/Application');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { ALLOWED_STATUSES, ALLOWED_JOB_TYPES } = require('../models/Application');

const getApplications = asyncHandler(async (req, res) => {
  const { status, search, sort = '-createdAt' } = req.query;

  const filter = { user: req.user._id };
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

  const allowedSorts = new Set([
    '-createdAt', 'createdAt', '-appliedDate', 'appliedDate',
    '-nextFollowUp', 'nextFollowUp', 'company', '-company', 'status', '-status',
  ]);
  const sortBy = allowedSorts.has(sort) ? sort : '-createdAt';

  const applications = await Application.find(filter).sort(sortBy);
  res.json({ success: true, count: applications.length, data: applications });
});

const getStats = asyncHandler(async (req, res) => {
  const user = req.user._id;
  const total = await Application.countDocuments({ user });
  const byStatusAgg = await Application.aggregate([
    { $match: { user } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const byStatus = ALLOWED_STATUSES.reduce((acc, s) => {
    acc[s] = 0;
    return acc;
  }, {});
  byStatusAgg.forEach((item) => {
    byStatus[item._id] = item.count;
  });

  const recent = await Application.find({ user }).sort('-createdAt').limit(5);
  const dueSoon = await Application.find({
    user,
    nextFollowUp: { $ne: null, $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
    status: { $nin: ['Offer', 'Rejected'] },
  }).sort('nextFollowUp').limit(5);

  res.json({ success: true, data: { total, byStatus, recent, dueSoon } });
});

const getApplicationById = asyncHandler(async (req, res) => {
  const app = await Application.findOne({ _id: req.params.id, user: req.user._id });
  if (!app) throw new ApiError(404, 'Application not found');
  res.json({ success: true, data: app });
});

const createApplication = asyncHandler(async (req, res) => {
  const payload = sanitizePayload(req.body);
  const app = await Application.create({ ...payload, user: req.user._id });
  res.status(201).json({ success: true, data: app, message: 'Application created' });
});

const updateApplication = asyncHandler(async (req, res) => {
  const payload = sanitizePayload(req.body);
  const app = await Application.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    payload,
    { new: true, runValidators: true }
  );
  if (!app) throw new ApiError(404, 'Application not found');
  res.json({ success: true, data: app, message: 'Application updated' });
});

const deleteApplication = asyncHandler(async (req, res) => {
  const app = await Application.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!app) throw new ApiError(404, 'Application not found');
  res.json({ success: true, message: 'Application deleted' });
});

const getMeta = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { statuses: ALLOWED_STATUSES, jobTypes: ALLOWED_JOB_TYPES } });
});

function sanitizePayload(body) {
  const allowed = ['company', 'role', 'location', 'jobType', 'status', 'appliedDate', 'nextFollowUp', 'link', 'notes'];
  const out = {};
  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(body, key)) {
      out[key] = body[key] === '' && key === 'nextFollowUp' ? null : body[key];
    }
  }
  return out;
}

module.exports = {
  getApplications, getApplicationById, createApplication, updateApplication,
  deleteApplication, getStats, getMeta,
};
