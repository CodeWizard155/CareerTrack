import { useState } from 'react';
import api, { getErrorMessage } from '../api/client.js';
import { Alert, Field } from './ui.jsx';

const EMAIL_RE = /^\S+@\S+\.\S+$/;
const isUrl = (v) => { try { return /^https?:$/.test(new URL(v).protocol); } catch { return false; } };

/**
 * Generic create/edit form driven by field definitions:
 *   { name, label, type: text|email|url|number|date|datetime-local|select|textarea, options, required, full }
 * `toInput(record)` maps an existing record to input values; `endpoint` is e.g. "/applications".
 */
export default function ResourceForm({ fields, initial, endpoint, onSaved, onCancel }) {
  const editing = Boolean(initial?._id);
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.name, initial?.[f.name] ?? f.default ?? ''])));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const validate = () => {
    const e = {};
    for (const f of fields) {
      const v = String(values[f.name] ?? '').trim();
      if (f.required && !v) e[f.name] = `${f.label} is required`;
      else if (v && f.type === 'email' && !EMAIL_RE.test(v)) e[f.name] = 'Enter a valid email';
      else if (v && f.type === 'url' && !isUrl(v)) e[f.name] = 'Enter a full URL (https://…)';
      else if (v && f.type === 'number' && (Number.isNaN(Number(v)) || Number(v) < 0)) e[f.name] = 'Enter a positive number';
      else if (v && f.maxLength && v.length > f.maxLength) e[f.name] = `At most ${f.maxLength} characters`;
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (ev) => {
    ev.preventDefault();
    setServerError('');
    if (!validate()) return;
    const payload = {};
    for (const f of fields) {
      let v = values[f.name];
      if (f.type === 'datetime-local' || f.type === 'date') v = v ? new Date(v).toISOString() : '';
      // On edit send '' so the server clears the field; on create omit empties
      if (v === '' && !editing) continue;
      payload[f.name] = v;
    }
    setSaving(true);
    try {
      const res = editing
        ? await api.put(`${endpoint}/${initial._id}`, payload)
        : await api.post(endpoint, payload);
      onSaved(res.data.data);
    } catch (err) {
      setServerError(getErrorMessage(err, 'Could not save'));
      setSaving(false);
    }
  };

  const set = (name) => (e) => setValues((v) => ({ ...v, [name]: e.target.value }));

  return (
    <form onSubmit={onSubmit} noValidate>
      <Alert>{serverError}</Alert>
      <div className="form-grid">
        {fields.map((f) => {
          const common = { value: values[f.name], onChange: set(f.name), 'aria-invalid': Boolean(errors[f.name]) };
          let input;
          if (f.type === 'select') {
            input = (
              <select {...common}>
                {!f.required || !values[f.name] ? <option value="">{f.placeholder || 'Select…'}</option> : null}
                {f.options.map((o) => (typeof o === 'string'
                  ? <option key={o} value={o}>{o}</option>
                  : <option key={o.value} value={o.value}>{o.label}</option>))}
              </select>
            );
          } else if (f.type === 'textarea') {
            input = <textarea rows={4} {...common} />;
          } else {
            input = <input type={f.type || 'text'} min={f.type === 'number' ? 0 : undefined} {...common} />;
          }
          return (
            <div key={f.name} className={f.full ? 'span-2' : ''}>
              <Field label={f.label} required={f.required} error={errors[f.name]}>{input}</Field>
            </div>
          );
        })}
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={saving}>Cancel</button>
        <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Create'}</button>
      </div>
    </form>
  );
}
