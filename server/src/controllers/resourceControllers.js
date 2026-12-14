import mongoose from 'mongoose';
import crudFactory from './crudFactory.js';
import { JobApplication } from '../models/JobApplication.js';
import { Recruiter } from '../models/Recruiter.js';
import { Interview } from '../models/Interview.js';
import ErrorResponse from '../utils/errorResponse.js';

const EMAIL_RE = /^\S+@\S+\.\S+$/;
const isUrl = (v) => {
  try {
    const u = new URL(v);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
};
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const requireOnCreate = (data, isUpdate, keys) => {
  if (isUpdate) return;
  for (const [key, msg] of keys) {
    if (data[key] === undefined || data[key] === null || data[key] === '') throw new ErrorResponse(msg, 400);
  }
};

const checkMaxLength = (data, limits) => {
  for (const [key, max] of Object.entries(limits)) {
    if (typeof data[key] === 'string' && data[key].length > max) {
      throw new ErrorResponse(`${key} must be at most ${max} characters`, 400);
    }
  }
};

const checkDate = (data, key, label) => {
  if (data[key] !== undefined && data[key] !== null && Number.isNaN(new Date(data[key]).getTime())) {
    throw new ErrorResponse(`${label} must be a valid date`, 400);
  }
};

/* ---------------------------- Applications ---------------------------- */

const APP_SORTS = {
  newest: { applicationDate: -1, createdAt: -1 },
  oldest: { applicationDate: 1, createdAt: 1 },
  company: { company: 1 },
  updated: { updatedAt: -1 },
};

export const applications = crudFactory(JobApplication, {
  label: 'Application',
  fields: ['company', 'jobTitle', 'location', 'jobType', 'salary', 'applicationDate', 'jobUrl', 'status', 'personalNotes'],
  async validate(data, req, { isUpdate }) {
    requireOnCreate(data, isUpdate, [
      ['company', 'Company is required'],
      ['jobTitle', 'Job title is required'],
      ['jobType', 'Job type is required'],
    ]);
    checkMaxLength(data, { company: 120, jobTitle: 120, location: 120, personalNotes: 5000 });
    if (data.salary !== undefined && data.salary !== null) {
      const n = Number(data.salary);
      if (!Number.isFinite(n) || n < 0) throw new ErrorResponse('Salary must be a non-negative number', 400);
      data.salary = n;
    }
    checkDate(data, 'applicationDate', 'Application date');
    if (data.jobUrl && !isUrl(data.jobUrl)) throw new ErrorResponse('Job URL must be a valid http(s) URL', 400);
  },
  buildQuery(req) {
    const q = {};
    const { status, jobType, search } = req.query;
    if (typeof status === 'string' && status) q.status = status;
    if (typeof jobType === 'string' && jobType) q.jobType = jobType;
    if (typeof search === 'string' && search.trim()) {
      const re = new RegExp(escapeRegex(search.trim().slice(0, 100)), 'i');
      q.$or = [{ company: re }, { jobTitle: re }, { location: re }];
    }
    return q;
  },
  sort: (req) => APP_SORTS[req.query.sort] || APP_SORTS.newest,
  // Interviews belong to an application: remove them with it
  async onDelete(doc, req) {
    await Interview.deleteMany({ application: doc._id, user: req.user.id });
  },
});

/* ----------------------------- Recruiters ----------------------------- */

export const recruiters = crudFactory(Recruiter, {
  label: 'Recruiter',
  fields: ['name', 'email', 'phone', 'linkedIn', 'notes'],
  async validate(data, req, { isUpdate }) {
    requireOnCreate(data, isUpdate, [['name', 'Name is required']]);
    checkMaxLength(data, { name: 100, phone: 30, notes: 5000 });
    if (data.email && !EMAIL_RE.test(data.email)) throw new ErrorResponse('Email must be valid', 400);
    if (data.phone && !/^[+\d\s().-]{5,30}$/.test(data.phone)) throw new ErrorResponse('Phone number is invalid', 400);
    if (data.linkedIn && !isUrl(data.linkedIn)) throw new ErrorResponse('LinkedIn must be a valid http(s) URL', 400);
  },
  buildQuery(req) {
    const { search } = req.query;
    if (typeof search === 'string' && search.trim()) {
      const re = new RegExp(escapeRegex(search.trim().slice(0, 100)), 'i');
      return { $or: [{ name: re }, { email: re }] };
    }
    return {};
  },
  sort: () => ({ name: 1 }),
});

/* ----------------------------- Interviews ----------------------------- */

export const interviews = crudFactory(Interview, {
  label: 'Interview',
  fields: ['application', 'dateTime', 'round', 'type', 'meetingLink', 'preparationNotes'],
  populate: { path: 'application', select: 'company jobTitle status' },
  async validate(data, req, { isUpdate }) {
    requireOnCreate(data, isUpdate, [
      ['application', 'Application is required'],
      ['dateTime', 'Date and time are required'],
      ['round', 'Round is required'],
      ['type', 'Interview type is required'],
    ]);
    checkMaxLength(data, { round: 100, preparationNotes: 5000 });
    checkDate(data, 'dateTime', 'Date and time');
    if (data.meetingLink && !isUrl(data.meetingLink)) throw new ErrorResponse('Meeting link must be a valid http(s) URL', 400);
    if (data.application !== undefined) {
      // The linked application must exist AND belong to the current user
      const ok = mongoose.isValidObjectId(data.application)
        && (await JobApplication.exists({ _id: data.application, user: req.user.id }));
      if (!ok) throw new ErrorResponse('Selected application not found', 400);
    }
  },
  buildQuery(req) {
    const q = {};
    const { application, when } = req.query;
    if (typeof application === 'string' && mongoose.isValidObjectId(application)) q.application = application;
    if (when === 'upcoming') q.dateTime = { $gte: new Date() };
    if (when === 'past') q.dateTime = { $lt: new Date() };
    return q;
  },
  sort: (req) => (req.query.when === 'past' ? { dateTime: -1 } : { dateTime: 1 }),
});

/* ------------------------------ Dashboard ----------------------------- */

export const dashboardStats = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const [byStatus, totalRecruiters, upcoming, recent] = await Promise.all([
      JobApplication.aggregate([{ $match: { user: userId } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
      Recruiter.countDocuments({ user: userId }),
      Interview.find({ user: userId, dateTime: { $gte: new Date() } })
        .sort({ dateTime: 1 }).limit(5).populate('application', 'company jobTitle'),
      JobApplication.find({ user: userId }).sort({ updatedAt: -1 }).limit(5),
    ]);
    const statusCounts = Object.fromEntries(byStatus.map((s) => [s._id, s.count]));
    const totalApplications = byStatus.reduce((n, s) => n + s.count, 0);
    res.json({
      success: true,
      data: { totalApplications, statusCounts, totalRecruiters, upcomingInterviews: upcoming, recentApplications: recent },
    });
  } catch (err) {
    next(err);
  }
};
