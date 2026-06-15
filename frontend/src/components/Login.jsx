import React, { useState } from 'react';
import logo from '../assets/logo.jpg';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export default function Login({ onLogin }) {
  const [role, setRole] = useState('ESTUDIANTE');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const isTeacher = role === 'PROFESOR';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!identifier.trim() || !password.trim()) {
      setError('Completa todos los campos para continuar.');
      return;
    }

    try {
      const payload = {
        role,
        password,
        ...(isTeacher ? { rfc: identifier.trim() } : { correo: identifier.trim() })
      };

      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.msg || 'Error al iniciar sesión. Revisa tus credenciales.');
        return;
      }

      onLogin({
        token: data.token,
        user: data.user,
      });
    } catch (err) {
      console.error(err);
      setError('No se pudo conectar con el servidor. Intenta nuevamente.');
    }
  };

  const handleDemoLogin = () => {
    onLogin({
      token: 'demo-local',
      user: {
        id: 'demo',
        nombre: isTeacher ? 'Profesor Demo' : 'Alumno Demo',
        role,
      },
    });
  };

  return (
    <div className="login-screen">
      <section className="login-panel">
        <div className="login-brand">
          <img src={logo} alt="Logo escolar" />
          <div>
            <h1>Registro de Aseo</h1>
            <p>Inicio de sesion</p>
          </div>
        </div>

        <div className="role-switch" aria-label="Tipo de usuario">
          <button
            type="button"
            className={role === 'ESTUDIANTE' ? 'active' : ''}
            onClick={() => {
              setRole('ESTUDIANTE');
              setIdentifier('');
              setError('');
            }}
          >
            Alumno
          </button>
          <button
            type="button"
            className={role === 'PROFESOR' ? 'active' : ''}
            onClick={() => {
              setRole('PROFESOR');
              setIdentifier('');
              setError('');
            }}
          >
            Profesor
          </button>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label htmlFor="login-identifier">
            {isTeacher ? 'RFC' : 'Correo'}
          </label>
          <input
            id="login-identifier"
            type={isTeacher ? 'text' : 'email'}
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder={isTeacher ? 'RFC del profesor' : 'correo@escuela.edu'}
            autoComplete={isTeacher ? 'username' : 'email'}
          />

          <label htmlFor="login-password">Contrasena</label>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Tu contrasena"
            autoComplete="current-password"
          />

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="login-submit">
            Entrar
          </button>
        </form>

        <button type="button" className="demo-login-btn" onClick={handleDemoLogin}>
          Probar sin backend
        </button>
      </section>
    </div>
  );
}
