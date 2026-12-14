import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  application: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobApplication',
    required: true,
  },
  dateTime: {
    type: Date,
    required: true,
  },
  round: {
    type: String,
    required: true,
    trim: true,
  },
  type: {
    type: String,
    enum: ['Phone', 'Video', 'On-site', 'Technical', 'Behavioral', 'Other'],
    required: true,
  },
  meetingLink: {
    type: String,
    trim: true,
  },
  preparationNotes: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true,
});

interviewSchema.index({ user: 1, dateTime: 1 });

export const Interview = mongoose.model('Interview', interviewSchema);