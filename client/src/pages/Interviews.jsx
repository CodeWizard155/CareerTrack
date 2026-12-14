import { useState } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../hooks/useFetch.js';
import useCrudPage from '../hooks/useCrudPage.js';
import ResourceForm from '../components/ResourceForm.jsx';
import { Alert, EmptyState, Modal, Spinner } from '../components/ui.jsx';
import { INTERVIEW_TYPES, formatDateTime, toDateTimeInput } from '../constants.js';

export default function Interviews() {
  const [when, setWhen] = useState('upcoming');
  const { data, loading, error, reload } = useFetch('/interviews', { when: when === 'all' ? undefined : when });
  const apps = useFetch('/applications', { sort: 'company' });
  const { editing, setEditing, onSaved, remove, actionError, deletingId } = useCrudPage('/interviews', reload);

  const appOptions = (apps.data || []).map((a) => ({ value: a._id, label: `${a.company} — ${a.jobTitle}` }));
  const fields = [
    { name: 'application', label: 'Application', type: 'select', options: appOptions, required: true, full: true },
    { name: 'dateTime', label: 'Date & time', type: 'datetime-local', required: true },
    { name: 'type', label: 'Type', type: 'select', options: INTERVIEW_TYPES, required: true },
    { name: 'round', label: 'Round', required: true, maxLength: 100 },
    { name: 'meetingLink', label: 'Meeting link', type: 'url' },
    { name: 'preparationNotes', label: 'Preparation notes', type: 'textarea', full: true, maxLength: 5000 },
  ];

  const noApps = apps.data && apps.data.length === 0;

  return (
    <>
      <div className="page-head">
        <h1>Interviews</h1>
        <button className="btn btn-primary" onClick={() => setEditing({})} disabled={!apps.data || noApps}>
          + Schedule interview
        </button>
      </div>
      <div className="toolbar tabs" role="tablist">
        {['upcoming', 'past', 'all'].map((w) => (
          <button key={w} role="tab" aria-selected={when === w} className={when === w ? 'tab active' : 'tab'}
            onClick={() => setWhen(w)}>{w[0].toUpperCase() + w.slice(1)}</button>
        ))}
      </div>

      {noApps && <Alert type="info">Add an <Link to="/applications">application</Link> first, then schedule its interviews.</Alert>}
      <Alert>{error || actionError || apps.error}</Alert>
      {loading && !data ? <Spinner /> : data && data.length === 0 ? (
        <EmptyState title={`No ${when === 'all' ? '' : when} interviews`} />
      ) : data && (
        <div className="cards">
          {data.map((i) => (
            <article key={i._id} className="card">
              <div className="muted small">{formatDateTime(i.dateTime)}</div>
              <h3>{i.application ? `${i.application.company} — ${i.application.jobTitle}` : 'Application removed'}</h3>
              <div>{i.round} · {i.type}</div>
              {i.meetingLink && <div><a href={i.meetingLink} target="_blank" rel="noreferrer">Join meeting</a></div>}
              {i.preparationNotes && <p className="muted pre">{i.preparationNotes}</p>}
              <div className="card-actions">
                <button className="btn btn-sm" onClick={() => setEditing(i)}>Edit</button>
                <button className="btn btn-sm btn-danger" disabled={deletingId === i._id}
                  onClick={() => remove(i._id, 'Delete this interview?')}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}

      {editing && (
        <Modal title={editing._id ? 'Edit interview' : 'Schedule interview'} onClose={() => setEditing(null)}>
          <ResourceForm
            fields={fields}
            endpoint="/interviews"
            initial={editing._id
              ? { ...editing, application: editing.application?._id || '', dateTime: toDateTimeInput(editing.dateTime) }
              : {}}
            onSaved={onSaved}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}
    </>
  );
}
