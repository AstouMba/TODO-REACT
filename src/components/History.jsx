import React, { useEffect, useState } from "react";
import { useApp } from "../hooks/useApp";

const History = ({ taskId }) => {
  const { API_BASE_URL, getAuthHeaders, isLoading, setIsLoading } = useApp();
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");

  const fetchHistory = async () => {
    try {
      setIsLoading(true);
      setError("");
      const res = await fetch(`${API_BASE_URL}/tasks/${taskId}/historique`, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Impossible de charger l'historique");
      const data = await res.json();
      setHistory(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      console.error(err);
      setError("Erreur lors du chargement de l'historique");
      setHistory([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (taskId) fetchHistory();
  }, [taskId]);

  return (
    <div className="space-y-2">
      {error && <p className="text-red-500">{error}</p>}
      {history.length === 0 ? (
        <p className="text-gray-500">Aucun historique disponible</p>
      ) : (
        history.map((entry) => (
          <div key={entry.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-2 h-2 bg-pink-500 rounded-full mt-2"></div>
            <div>
              <div className="font-medium">{entry.action || "Création"}</div>
              <div className="text-xs text-gray-500">
                {new Date(entry.modifiedAt || entry.createdAt).toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">{entry.user?.login || "Utilisateur inconnu"}</div>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default History;
