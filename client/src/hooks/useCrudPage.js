import { useState } from 'react';
import api, { getErrorMessage } from '../api/client.js';

// Modal open/close state + delete with confirmation, shared by the CRUD pages.
export default function useCrudPage(endpoint, reload) {
  const [editing, setEditing] = useState(null); // null = closed, {} = new, record = edit
  const [actionError, setActionError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const onSaved = () => { setEditing(null); reload(); };

  const remove = async (id, message) => {
    if (!window.confirm(message)) return;
    setActionError('');
    setDeletingId(id);
    try {
      await api.delete(`${endpoint}/${id}`);
      reload();
    } catch (err) {
      setActionError(getErrorMessage(err, 'Delete failed'));
    } finally {
      setDeletingId(null);
    }
  };

  return { editing, setEditing, onSaved, remove, actionError, deletingId };
}
