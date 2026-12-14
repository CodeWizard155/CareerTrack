import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useFetch from '../hooks/useFetch.js';
import useCrudPage from '../hooks/useCrudPage.js';
import ResourceForm from '../components/ResourceForm.jsx';
import { Alert, EmptyState, Modal, Spinner, StatusBadge } from '../components/ui.jsx';
import { JOB_TYPES, STATUSES, formatDate, toDateInput } from '../constants.js';

const FIELDS = [
  { name: 'company', label: 'Company', required: true, maxLength: 120 },
  { name: 'jobTitle', label: 'Job title', required: true, maxLength: 120 },
  { name: 'jobType', label: 'Job type', type: 'select', options: JOB_TYPES, required: true },
  { name: 'status', label: 'Status', type: 'select', options: STATUSES, required: true, default: 'Wishlist' },
  { name: 'location', label: 'Location', maxLength: 120 },
  { name: 'salary', label: 'Salary', type: 'number' },
  { name: 'applicationDate', label: 'Application date', type: 'date' },
  { name: 'jobUrl', label: 'Job URL', type: 'url' },
  { name: 'personalNotes', label: 'Notes', type: 'textarea', full: true, maxLength: 5000 },
];

export default function Applications() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const sort = params.get('sort') || 'newest';
  const [search, setSearch] = useState(params.get('search') || '');
  const [debounced, setDebounced] = useState(search);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const { data, loading, error, reload } = useFetch('/applications', { status, sort, search: debounced });
  const { editing, setEditing, onSaved, remove, actionError, deletingId } = useCrudPage('/applications', reload);

  const setParam = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    setParams(next, { replace: true });
  };

  return (
    <>
      <div className="page-head">
        <h1>Applications</h1>
        <button className="btn btn-primary" onClick={() => setEditing({})}>+ New application</button>
      </div>

      <div className="toolbar">
        <input type="search" placeholder="Search company, title, location…" value={search}
          onChange={(e) => setSearch(e.target.value)} aria-label="Search applications" />
        <select value={status} onChange={(e) => setParam('status', e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={sort} onChange={(e) => setParam('sort', e.target.value)} aria-label="Sort">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="company">Company A–Z</option>
          <option value="updated">Recently updated</option>
        </select>
      </div>

      <Alert>{error || actionError}</Alert>
      {loading && !data ? <Spinner /> : data && data.length === 0 ? (
        <EmptyState title={status || debounced ? 'No matching applications' : 'No applications yet'}>
          {!status && !debounced && <p>Start tracking your job search by adding an application.</p>}
        </EmptyState>
      ) : data && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Company</th><th>Role</th><th>Type</th><th>Status</th><th>Applied</th><th aria-label="Actions" /></tr>
            </thead>
            <tbody>
              {data.map((a) => (
                <tr key={a._id}>
                  <td data-label="Company">
                    <strong>{a.company}</strong>
                    {a.location && <div className="muted small">{a.location}</div>}
                  </td>
                  <td data-label="Role">
                    {a.jobUrl ? <a href={a.jobUrl} target="_blank" rel="noreferrer">{a.jobTitle}</a> : a.jobTitle}
                  </td>
                  <td data-label="Type">{a.jobType}</td>
                  <td data-label="Status"><StatusBadge status={a.status} /></td>
                  <td data-label="Applied">{formatDate(a.applicationDate)}</td>
                  <td className="actions">
                    <button className="btn btn-sm" onClick={() => setEditing(a)}>Edit</button>
                    <button className="btn btn-sm btn-danger" disabled={deletingId === a._id}
                      onClick={() => remove(a._id, `Delete ${a.jobTitle} at ${a.company}? Its interviews will be deleted too.`)}>
                      {deletingId === a._id ? '…' : 'Delete'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <Modal title={editing._id ? 'Edit application' : 'New application'} onClose={() => setEditing(null)}>
          <ResourceForm
            fields={FIELDS}
            endpoint="/applications"
            initial={editing._id
              ? { ...editing, applicationDate: toDateInput(editing.applicationDate), salary: editing.salary ?? '' }
              : { applicationDate: toDateInput(new Date()) }}
            onSaved={onSaved}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}
    </>
  );
}
