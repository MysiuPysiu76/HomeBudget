
import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../AuthContext.js';

import Button from '../Button.jsx';
import InputBox from '../InputBox.jsx';
import {useTranslation} from "react-i18next";

export default function LoginForm({ onError }) { 
  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const { t } = useTranslation();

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
      if (!response.ok) {
        const message = data.error === 'account_disabled' ? t('auth.error.account-disabled') : data.error || t('auth.error.unable-login');
        throw new Error(message);
      }

      setUser(data.user);
      navigate('/dashboard');
    } catch (error) {
      onError(error.message || t("auth.error.server"));
    }
  }

  return (
    <form className="flex flex-col" onSubmit={handleSubmit}>
      <InputBox
        name={t("auth.form.login")}
        id="identity"
        type="text"
        autoComplete="username"
        value={identity}
        placeholder={t("auth.form.placeholder.login")}
        onChange={(event) => setIdentity(event.target.value)}
        required />
      <InputBox
        name={t("auth.form.password")}
        id="password"
        type="password"
        autoComplete="current-password"
        value={password}
        placeholder={t("auth.form.placeholder.password")}
        onChange={(event) => setPassword(event.target.value)}
        required />
      <Button text={t("auth.login")} type="submit" />
    </form>
  );
}
