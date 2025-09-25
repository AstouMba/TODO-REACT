import React, { useState, useContext, createContext, useEffect } from "react";
import { API_BASE_URL } from "../config";

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    // Récupérer l'user sauvegardé au reload
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [activeFilter, setActiveFilter] = useState("all");

  const getToken = () => localStorage.getItem("token");

  // Pour les requêtes JSON normales
  const getAuthHeaders = () => ({
    Authorization: `Bearer ${getToken()}`,
    "Content-Type": "application/json",
  });

  // Pour les requêtes avec FormData (fichiers)
  const getAuthHeadersForFormData = () => ({
    Authorization: `Bearer ${getToken()}`,
    // Pas de Content-Type ! Le navigateur le définit automatiquement pour FormData
  });

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setTasks([]);
  };

  // Sauvegarder user quand il change
  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    }
  }, [user]);

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        tasks,
        setTasks,
        isLoading,
        setIsLoading,
        error,
        setError,
        showNewTaskModal,
        setShowNewTaskModal,
        selectedTask,
        setSelectedTask,
        activeFilter,
        setActiveFilter,
        API_BASE_URL,
        getToken,
        getAuthHeaders,
        getAuthHeadersForFormData, // Nouvelle fonction ajoutée
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp doit être utilisé dans AppProvider");
  return context;
};