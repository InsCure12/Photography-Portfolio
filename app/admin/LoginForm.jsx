'use client';

import { useActionState } from 'react';
import { login } from './actions';

export default function LoginForm() {
  const [error, action, pending] = useActionState(login, '');
  return (
    <form action={action}>
      <div className="form-row">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <button className="btn" disabled={pending}>{pending ? 'Memeriksa' : 'Masuk'}</button>
      <p role="alert">{error}</p>
    </form>
  );
}
