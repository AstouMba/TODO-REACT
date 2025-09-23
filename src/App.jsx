import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Login from './components/Login';
import Register from './components/Register';
import Header from './components/Header';
import Tasks from './components/Tasks';
import TaskModal from './components/TaskModal';
import History from './components/History';
import Permissions from './components/Permissions';

const TodoAppContent = () => {
  const { user, activePage, activeTab } = useApp();

  if (!user) {
    if (activePage === 'login') return <Login />;
    if (activePage === 'register') return <Register />;
  }

  // Rendu selon l’onglet actif
  let content;
  switch (activeTab) {
    case 'tasks':
      content = <Tasks />;
      break;
    case 'history':
      content = <History/>;
      break;
    case 'permissions':
      content = <Permissions />;
      break;
    default:
      content = <Tasks />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      {content}
      <TaskModal />
    </div>
  );
};

const App = () => (
  <AppProvider>
    <TodoAppContent />
  </AppProvider>
);

export default App;
