import React, { useState, useContext, createContext } from 'react';
import { API_BASE_URL } from '../config';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('tasks');

  const [activePage, setActivePage] = useState('login'); // 'login' | 'register' | 'tasks'

  const getToken = () => localStorage.getItem('token');
  const getAuthHeaders = () => ({
    Authorization: `Bearer ${getToken()}`,
    'Content-Type': 'application/json',
  });

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setTasks([]);
    setActivePage('login');
  };

  return (
    <AppContext.Provider
      value={{
        user, setUser, tasks, setTasks,
        isLoading, setIsLoading, error, setError,
        showNewTaskModal, setShowNewTaskModal,
        selectedTask, setSelectedTask,
        activeFilter, setActiveFilter,
        activeTab, setActiveTab,
        activePage, setActivePage,   // exposer activePage
        API_BASE_URL, getToken, getAuthHeaders, logout
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp doit être utilisé dans AppProvider');
  return context;
};
