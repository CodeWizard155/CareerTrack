import { useEffect, useState } from 'react';
import useFetch from '../hooks/useFetch.js';
import useCrudPage from '../hooks/useCrudPage.js';
import ResourceForm from '../components/ResourceForm.jsx';
import { Alert, EmptyState, Modal, Spinner } from '../components/ui.jsx';

const FIELDS = [
  { name: 'name', label: 'Name', required: true, maxLength: 100 },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'phone', label: 'Phone', type: 'tel', maxLength: 30 },
  { name: 'linkedIn', label: 'LinkedIn URL', type: 'url' },
  { name: 'notes', label: 'Notes', type: 'textarea', full: true, maxLength: 5000 },
];

export default function Recruiters() {
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const { data, loading, error, reload } = useFetch('/recruiters', { search: debounced });
  const { editing, setEditing, onSaved, remove, actionError, deletingId } = useCrudPage('/recruiters', reload);

  return (
    <>
      <div className="page-head">
        <h1>Recruiters</h1>
        <button className="btn btn-primary" onClick={() => setEditing({})}>+ New recruiter</button>
      </div>
      <div className="toolbar">
        <input type="search" placeholder="Search name or email…" value={search}
          onChange={(e) => setSearch(e.target.value)} aria-label="Search recruiters" />
      </div>

      <Alert>{error || actionError}</Alert>
      {loading && !data ? <Spinner /> : data && data.length === 0 ? (
        <EmptyState title={debounced ? 'No matching recruiters' : 'No recruiters yet'}>
          {!debounced && <p>Keep track of the people you talk to.</p>}
        </EmptyState>
      ) : data && (
        <div className="cards">
          {data.map((r) => (
            <article key={r._id} className="card">
              <h3>{r.name}</h3>
              {r.email && <div><a href={`mailto:${r.email}`}>{r.email}</a></div>}
              {r.phone && <div>{r.phone}</div>}
              {r.linkedIn && <div><a href={r.linkedIn} target="_blank" rel="noreferrer">LinkedIn profile</a></div>}
              {r.notes && <p className="muted pre">{r.notes}</p>}
              <div className="card-actions">
                <button className="btn btn-sm" onClick={() => setEditing(r)}>Edit</button>
                <button className="btn btn-sm btn-danger" disabled={deletingId === r._id}
                  onClick={() => remove(r._id, `Delete recruiter ${r.name}?`)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}

      {editing && (
        <Modal title={editing._id ? 'Edit recruiter' : 'New recruiter'} onClose={() => setEditing(null)}>
          <ResourceForm fields={FIELDS} endpoint="/recruiters" initial={editing}
            onSaved={onSaved} onCancel={() => setEditing(null)} />
        </Modal>
      )}
    </>
  );
}
