import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import InputField from './ InputField';

const Register = () => {
  const [credentials, setCredentials] = useState({ login: '', password: '', nom: '' });
  const [successMessage, setSuccessMessage] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const { setError, setIsLoading, isLoading, API_BASE_URL } = useApp();

  // Validation simple
  const validate = () => {
    const errs = {};
    if (!credentials.nom.trim()) errs.nom = "Le nom est requis";
    if (!credentials.login.trim()) errs.login = "Le login est requis";
    if (!credentials.password.trim()) {
      errs.password = "Le mot de passe est requis";
    } else if (credentials.password.length < 6) {
      errs.password = "Le mot de passe doit contenir au moins 6 caractères";
    }
    return errs;
  };

  const handleRegister = async () => {
    const errs = validate();
    setValidationErrors(errs);

    if (Object.keys(errs).length > 0) return;

    try {
      setIsLoading(true);
      setError('');
      setSuccessMessage('');

      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Impossible de s\'inscrire');
        return;
      }

      setSuccessMessage('Inscription réussie ! Veuillez vous connecter.');
      setCredentials({ login: '', password: '', nom: '' });
    } catch (err) {
      console.error('Erreur inscription:', err);
      setError('Impossible de s\'inscrire, vérifiez votre connexion');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-pink-50">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4 text-center">Inscription</h2>

        {successMessage && <div className="mb-4 text-green-600 text-center">{successMessage}</div>}
        {isLoading && <div className="mb-4 text-gray-600 text-center">Inscription en cours...</div>}

        <InputField
          placeholder="Nom"
          value={credentials.nom}
          onChange={e => setCredentials({ ...credentials, nom: e.target.value })}
          error={validationErrors.nom}
          disabled={isLoading}
        />

        <InputField
          placeholder="Login"
          value={credentials.login}
          onChange={e => setCredentials({ ...credentials, login: e.target.value })}
          error={validationErrors.login}
          disabled={isLoading}
        />

        <InputField
          type="password"
          placeholder="Mot de passe"
          value={credentials.password}
          onChange={e => setCredentials({ ...credentials, password: e.target.value })}
          onKeyPress={(e) => e.key === 'Enter' && handleRegister()}
          error={validationErrors.password}
          disabled={isLoading}
        />

        <button
          onClick={handleRegister}
          className="w-full bg-pink-600 text-white py-2 rounded hover:bg-pink-700 transition-colors font-medium"
        >
          {isLoading ? 'Inscription...' : 'S\'inscrire'}
        </button>

        <div className="mt-4 text-center text-sm text-gray-600">
          Déjà un compte ?{' '}
          <Link
            to="/login"
            className="text-pink-600 hover:underline font-medium"
          >
            Connectez-vous
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
