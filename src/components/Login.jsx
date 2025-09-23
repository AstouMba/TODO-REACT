import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { useApp } from '../context/AppContext';

const Login = () => {
  const [credentials, setCredentials] = useState({ login: '', password: '' });
  const [validationErrors, setValidationErrors] = useState({});
  const { setUser, setError, setIsLoading, isLoading, error, API_BASE_URL, setActivePage } = useApp();

  // Validation simple
  const validate = () => {
    const errs = {};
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

  const handleLogin = async () => {
    const errs = validate();
    setValidationErrors(errs);

    if (Object.keys(errs).length > 0) {
      return; // stop si erreurs
    }

    try {
      setIsLoading(true);
      setError('');
      
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || 'Identifiants incorrects');
      }

      const data = await response.json();
      localStorage.setItem('token', data.token);
      setUser(data.user);
      setError('');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Erreur de connexion');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-pink-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-pink-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <Check className="text-pink-600" size={24} />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Connexion</h1>
          <p className="text-gray-600">Accédez à vos tâches</p>
        </div>

        {/* Erreur backend */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <input
              type="text"
              placeholder="Login"
              value={credentials.login}
              onChange={(e) => setCredentials({ ...credentials, login: e.target.value })}
              className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                validationErrors.login ? 'border-red-400 focus:ring-red-500' : 'border-gray-300 focus:ring-pink-500'
              }`}
              disabled={isLoading}
            />
            {validationErrors.login && (
              <p className="text-red-500 text-sm mt-1">{validationErrors.login}</p>
            )}
          </div>

          <div>
            <input
              type="password"
              placeholder="Mot de passe"
              value={credentials.password}
              onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
              onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                validationErrors.password ? 'border-red-400 focus:ring-red-500' : 'border-gray-300 focus:ring-pink-500'
              }`}
              disabled={isLoading}
            />
            {validationErrors.password && (
              <p className="text-red-500 text-sm mt-1">{validationErrors.password}</p>
            )}
          </div>

          <button
            onClick={handleLogin}
            className="w-full bg-pink-600 hover:bg-pink-700 text-white py-3 rounded-lg transition-colors font-medium"
          >
            {isLoading ? 'Connexion...' : 'Se connecter'}
          </button>
        </div>

        {/* Lien vers l'inscription */}
        <div className="mt-4 text-center text-sm text-gray-600">
          Pas encore de compte ?{' '}
          <button
            onClick={() => setActivePage('register')}
            className="text-pink-600 hover:underline font-medium"
            disabled={isLoading}
          >
            Inscrivez-vous
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
