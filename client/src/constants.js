// Mirrors the enums in server/src/models
export const STATUSES = ['Wishlist', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected', 'Withdrawn'];
export const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Other'];
export const INTERVIEW_TYPES = ['Phone', 'Video', 'On-site', 'Technical', 'Behavioral', 'Other'];

export const formatDate = (d) => (d ? new Date(d).toLocaleDateString() : '—');
export const formatDateTime = (d) =>
  d ? new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '—';

// <input type="date"> / "datetime-local" values in local time
const pad = (n) => String(n).padStart(2, '0');
export const toDateInput = (d) => {
  if (!d) return '';
  const x = new Date(d);
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
};
export const toDateTimeInput = (d) => {
  if (!d) return '';
  const x = new Date(d);
  return `${toDateInput(x)}T${pad(x.getHours())}:${pad(x.getMinutes())}`;
};
