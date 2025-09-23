import React from "react";
import { Check, History, Shield, User, LogOut } from "lucide-react";
import { useApp } from "../hooks/useApp";

const Header = () => {
  const { user, logout, activeTab, setActiveTab, tasks = [] } = useApp();

  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const completedTasks = safeTasks.filter(
    (task) => task.isCompleted || task.completed
  ).length;

  const tabs = [
    { id: "tasks", label: "Tâches", icon: Check },
    // { id: "history", label: "Historique", icon: History },
    // { id: "permissions", label: "Permissions", icon: Shield },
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
          <div className="flex items-center gap-2 text-gray-600 text-sm">
            <User size={16} />
            <span>{user?.login}</span>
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
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                activeTab === tab.id
                  ? "bg-purple-100 text-purple-700 font-medium"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};

export default Header;
