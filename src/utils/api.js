// Fonctions API réutilisables
export const apiRequest = async (url, options = {}) => {
  const token = localStorage.getItem('token');
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    },
  };

  return fetch(url, { ...defaultOptions, ...options });
};

export const endpoints = {
  login: '/auth/login',
  tasks: '/tasks',
  taskHistory: (id) => `/tasks/${id}/historique`,
  grantPermission: (id) => `/grantpermission/${id}`,
  markDone: (id) => `/tasks/${id}/markDone`,
  markUndone: (id) => `/tasks/${id}/markUndone`,
};