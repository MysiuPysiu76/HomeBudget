
import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext.js';

import Button from './Button';
import InputBox from './InputBox';

export default function LoginForm({ onError }) { 
  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    onError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ identity, password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Log in error');

      setUser(data.user);
      navigate('/');
    } catch (error) {
      onError(error.message || 'Unable to connect with server');
    }
  }

  return (
    <form className="flex flex-col" onSubmit={handleSubmit}>
      <InputBox
        name="E-mail or username"
        id="identity"
        type="text"
        autoComplete="username"
        value={identity}
        onChange={(event) => setIdentity(event.target.value)}
        required />
      <InputBox
        name="Password"
        id="password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required />
      <Button text="Log in" type="submit" disabled={submitting} />
    </form>
  );
}
