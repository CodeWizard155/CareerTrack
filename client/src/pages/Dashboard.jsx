import { Link } from 'react-router-dom';
import useFetch from '../hooks/useFetch.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Alert, EmptyState, Spinner, StatusBadge } from '../components/ui.jsx';
import { STATUSES, formatDate, formatDateTime } from '../constants.js';

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch('/dashboard');

  if (loading && !data) return <Spinner />;
  if (error) return <Alert>{error} <button className="btn-link" onClick={reload}>Retry</button></Alert>;

  const { totalApplications, statusCounts, totalRecruiters, upcomingInterviews, recentApplications } = data;
  const active = ['Applied', 'Assessment', 'Interview'].reduce((n, s) => n + (statusCounts[s] || 0), 0);

  return (
    <>
      <div className="page-head">
        <h1>Welcome, {user.name.split(' ')[0]}</h1>
        <Link to="/applications" className="btn btn-primary">+ New application</Link>
      </div>

      <section className="stats">
        <div className="stat"><span>Total applications</span><strong>{totalApplications}</strong></div>
        <div className="stat"><span>In progress</span><strong>{active}</strong></div>
        <div className="stat"><span>Offers</span><strong>{statusCounts.Offer || 0}</strong></div>
        <div className="stat"><span>Recruiters</span><strong>{totalRecruiters}</strong></div>
      </section>

      <section className="card">
        <h2>Pipeline</h2>
        <div className="pipeline">
          {STATUSES.map((s) => (
            <Link key={s} to={`/applications?status=${s}`} className="pipeline-item">
              <StatusBadge status={s} /><strong>{statusCounts[s] || 0}</strong>
            </Link>
          ))}
        </div>
      </section>

      <div className="two-col">
        <section className="card">
          <h2>Upcoming interviews</h2>
          {upcomingInterviews.length === 0 ? <p className="muted">No upcoming interviews.</p> : (
            <ul className="list">
              {upcomingInterviews.map((i) => (
                <li key={i._id}>
                  <div><strong>{i.application?.company}</strong> · {i.round}</div>
                  <small className="muted">{formatDateTime(i.dateTime)} · {i.type}</small>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="card">
          <h2>Recently updated</h2>
          {recentApplications.length === 0 ? (
            <EmptyState title="No applications yet"><Link to="/applications">Add your first one</Link></EmptyState>
          ) : (
            <ul className="list">
              {recentApplications.map((a) => (
                <li key={a._id}>
                  <div><strong>{a.company}</strong> — {a.jobTitle} <StatusBadge status={a.status} /></div>
                  <small className="muted">Applied {formatDate(a.applicationDate)}</small>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
