import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const Register = () => {
  const [credentials, setCredentials] = useState({ login: '', password: '', nom: '' });
  const [successMessage, setSuccessMessage] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const { setError, setIsLoading, isLoading, API_BASE_URL, setActivePage } = useApp();

  // Validation simple
  const validate = () => {
    const errs = {};
    if (!credentials.nom.trim()) {
      errs.nom = "Le nom est requis";
    }
    if (!credentials.login.trim()) {
      errs.login = "Le login est requis";
    }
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

    if (Object.keys(errs).length > 0) {
      return; // stop si erreurs
    }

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

      // Inscription réussie → message et reset du formulaire
      setSuccessMessage('Inscription réussie ! Veuillez vous connecter.');
      setCredentials({ login: '', password: '', nom: '' });

      // Redirection vers login après 2 secondes
      setTimeout(() => setActivePage('login'), 2000);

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

        {/* NOM */}
        <div className="mb-3">
          <input
            type="text"
            placeholder="Nom"
            value={credentials.nom}
            onChange={e => setCredentials({ ...credentials, nom: e.target.value })}
            className={`w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 ${
              validationErrors.nom ? 'border-red-400 focus:ring-red-500' : 'border-gray-300 focus:ring-pink-500'
            }`}
            disabled={isLoading}
          />
          {validationErrors.nom && <p className="text-red-500 text-sm mt-1">{validationErrors.nom}</p>}
        </div>

        {/* LOGIN */}
        <div className="mb-3">
          <input
            type="text"
            placeholder="Login"
            value={credentials.login}
            onChange={e => setCredentials({ ...credentials, login: e.target.value })}
            className={`w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 ${
              validationErrors.login ? 'border-red-400 focus:ring-red-500' : 'border-gray-300 focus:ring-pink-500'
            }`}
            disabled={isLoading}
          />
          {validationErrors.login && <p className="text-red-500 text-sm mt-1">{validationErrors.login}</p>}
        </div>

        {/* PASSWORD */}
        <div className="mb-4">
          <input
            type="password"
            placeholder="Mot de passe"
            value={credentials.password}
            onChange={e => setCredentials({ ...credentials, password: e.target.value })}
            onKeyPress={(e) => e.key === 'Enter' && handleRegister()}
            className={`w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 ${
              validationErrors.password ? 'border-red-400 focus:ring-red-500' : 'border-gray-300 focus:ring-pink-500'
            }`}
            disabled={isLoading}
          />
          {validationErrors.password && <p className="text-red-500 text-sm mt-1">{validationErrors.password}</p>}
        </div>

        {/* Bouton */}
        <button
          onClick={handleRegister}
          className="w-full bg-pink-600 text-white py-2 rounded hover:bg-pink-700 transition-colors font-medium"
        >
          {isLoading ? 'Inscription...' : 'S\'inscrire'}
        </button>

        {/* Lien vers connexion */}
        <div className="mt-4 text-center text-sm text-gray-600">
          Déjà un compte ?{' '}
          <button
            onClick={() => setActivePage('login')}
            className="text-pink-600 hover:underline font-medium"
            disabled={isLoading}
          >
            Connectez-vous
          </button>
        </div>
      </div>
    </div>
  );
};

export default Register;
