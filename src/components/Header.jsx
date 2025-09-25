import React from "react";
import { Check, History, Shield, User, LogOut } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useApp } from "../hooks/useApp";

const Header = () => {
  const { user, logout, tasks = [] } = useApp();
  const location = useLocation();

  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const completedTasks = safeTasks.filter(
    (task) => task.isCompleted || task.completed
  ).length;

  const navigation = [
    { id: "tasks", label: "Tâches", icon: Check, path: "/tasks" },
    { id: "history", label: "Historique", icon: History, path: "/history" },
    { id: "permissions", label: "Permissions", icon: Shield, path: "/permissions" },
  ];

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-center">
        <h1 className="text-xl font-semibold text-gray-800 mb-2 md:mb-0">
          Ma Todo Liste
        </h1>

        {/* Affichage user + compteur */}
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-600">
            {completedTasks} / {safeTasks.length} tâches terminées
          </div>
          <div className="relative flex items-center gap-2 text-gray-600 text-sm">
            <User size={16} />
            <span>{user?.login}</span>
            {/* Cloche notification */}
            <div className="absolute -top-1 -right-3 w-3 h-3 bg-red-500 rounded-full animate-pulse" title="Notification de tâche"></div>
          </div>
          <button
            onClick={logout}
            className="text-gray-500 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-100"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>

      <nav className="flex space-x-1 px-4 py-2 bg-gray-50">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.id}
              to={item.path}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                isActive
                  ? "bg-purple-100 text-purple-700 font-medium"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Icon size={16} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
};

export default Header;
