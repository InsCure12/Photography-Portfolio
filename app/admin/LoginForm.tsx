'use client';

import { useActionState } from 'react';
import { login } from './actions';

export default function LoginForm() {
  const [error, action, pending] = useActionState(login, '');
  return (
    <form action={action}>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <button className="button" disabled={pending}>{pending ? 'Memeriksa' : 'Masuk'}</button>
      <p className="form-status" role="alert">{error}</p>
    </form>
  );
}
