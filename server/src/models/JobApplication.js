import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  company: {
    type: String,
    required: true,
    trim: true,
  },
  jobTitle: {
    type: String,
    required: true,
    trim: true,
  },
  location: {
    type: String,
    trim: true,
  },
  jobType: {
    type: String,
    enum: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Other'],
    required: true,
  },
  salary: {
    type: Number,
    min: 0,
  },
  applicationDate: {
    type: Date,
    default: Date.now,
  },
  jobUrl: {
    type: String,
    trim: true,
  },
  status: {
    type: String,
    enum: ['Wishlist', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected', 'Withdrawn'],
    default: 'Wishlist',
  },
  personalNotes: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true,
});

// Index for user-scoped queries
applicationSchema.index({ user: 1, status: 1 });

export const JobApplication = mongoose.model('JobApplication', applicationSchema);