import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import api from '../api/client.js';
import { AuthProvider } from '../context/AuthContext.jsx';
import AuthForm from '../pages/AuthForm.jsx';
import ResourceForm from '../components/ResourceForm.jsx';

vi.mock('../api/client.js', async (orig) => {
  const mod = await orig();
  const api = { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn(), interceptors: { response: { use: vi.fn(), eject: vi.fn() } } };
  return { ...mod, default: api };
});

beforeEach(() => {
  vi.clearAllMocks();
  api.get.mockRejectedValue({ response: { status: 401 } }); // not logged in
});

const renderAuth = (mode) => render(
  <MemoryRouter><AuthProvider><AuthForm mode={mode} /></AuthProvider></MemoryRouter>,
);

test('register form validates before calling the API', async () => {
  renderAuth('register');
  fireEvent.click(screen.getByRole('button', { name: /create account/i }));
  expect(await screen.findByText('Name is required')).toBeInTheDocument();
  expect(screen.getByText('Enter a valid email')).toBeInTheDocument();
  expect(screen.getByText('At least 6 characters')).toBeInTheDocument();
  expect(api.post).not.toHaveBeenCalled();
});

test('login shows the server error message', async () => {
  api.post.mockRejectedValue({ response: { data: { message: 'Invalid email or password' } } });
  renderAuth('login');
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'a@b.com' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'whatever' } });
  fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  expect(api.post).toHaveBeenCalledWith('/auth/login', { email: 'a@b.com', password: 'whatever' });
});

const FIELDS = [
  { name: 'name', label: 'Name', required: true },
  { name: 'email', label: 'Email', type: 'email' },
];

test('ResourceForm validates and posts only filled fields', async () => {
  const onSaved = vi.fn();
  api.post.mockResolvedValue({ data: { data: { _id: '1', name: 'Rita' } } });
  render(<ResourceForm fields={FIELDS} endpoint="/recruiters" onSaved={onSaved} onCancel={() => {}} />);

  fireEvent.click(screen.getByRole('button', { name: 'Create' }));
  expect(await screen.findByText('Name is required')).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText(/Name/), { target: { value: 'Rita' } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'bad' } });
  fireEvent.click(screen.getByRole('button', { name: 'Create' }));
  expect(await screen.findByText('Enter a valid email')).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText('Email'), { target: { value: '' } });
  fireEvent.click(screen.getByRole('button', { name: 'Create' }));
  await waitFor(() => expect(onSaved).toHaveBeenCalled());
  expect(api.post).toHaveBeenCalledWith('/recruiters', { name: 'Rita' });
});
