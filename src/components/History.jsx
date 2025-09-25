import React, { useEffect, useState } from "react";
import { useApp } from "../hooks/useApp";

const HistoryGlobal = () => {
  const { API_BASE_URL, getAuthHeaders, isLoading, setIsLoading } = useApp();
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");

  const fetchHistory = async () => {
    try {
      setIsLoading(true);
      setError("");
      const res = await fetch(`${API_BASE_URL}/historique`, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Impossible de charger l'historique");
      const data = await res.json();
      setHistory(data.data || data || []);
    } catch (err) {
      console.error(err);
      setError("Erreur lors du chargement de l'historique");
      setHistory([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div className="p-6 min-h-screen overflow-y-auto bg-gray-50">
      <h2 className="text-2xl font-semibold mb-4">Historique global</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      {history.length === 0 ? (
        <p className="text-gray-500">Aucun historique disponible</p>
      ) : (
        <div className="space-y-3">
          {history.map((entry) => (
            <div
              key={entry.id}
              className="flex items-start gap-4 p-4 bg-white border rounded-lg shadow-sm"
            >
              <div className="w-3 h-3 bg-pink-500 rounded-full mt-2"></div>
              <div className="flex-1">
                <div className="font-medium text-gray-800">{entry.action || "Création"}</div>
                <div className="text-xs text-gray-500">
                  {new Date(entry.modifiedAt || entry.createdAt).toLocaleString()}
                </div>
                <div className="text-sm text-gray-600">{entry.user?.login || "Utilisateur inconnu"}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryGlobal;
