import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Login from './components/Login';
import Register from './components/Register';
import Header from './components/Header';
import Tasks from './components/Tasks';
import HistoryGlobal from './components/History';
import PermissionsGlobal from './components/Permissions';
import TaskFormModal from './components/TaskFormModal';
import TaskDetailModal from './components/TaskDetailModal';

const TodoAppContent = () => {
  const { user, showNewTaskModal, selectedTask } = useApp();

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <Routes>
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/history" element={<HistoryGlobal />} />
        <Route path="/permissions" element={<PermissionsGlobal />} />
        <Route path="/" element={<Navigate to="/tasks" replace />} />
        <Route path="*" element={<Navigate to="/tasks" replace />} />
      </Routes>

      {/* Modal de création / modification */}
      {showNewTaskModal && <TaskFormModal task={selectedTask} />}

      {/* Modal de détail */}
      {selectedTask && !showNewTaskModal && <TaskDetailModal task={selectedTask} />}
    </div>
  );
};

const App = () => (
  <AppProvider>
    <Router>
      <TodoAppContent />
    </Router>
  </AppProvider>
);

export default App;
