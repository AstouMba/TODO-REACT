import React, { useEffect, useState } from "react";
import { useApp } from "../hooks/useApp";
import { PERMISSION_TYPES } from "../utils/constants";

const PermissionsGlobal = () => {
  const { API_BASE_URL, getAuthHeaders, isLoading, setIsLoading } = useApp();
  const [permissions, setPermissions] = useState([]);
  const [error, setError] = useState("");

  const fetchPermissions = async () => {
    try {
      setIsLoading(true);
      setError("");
      const res = await fetch(`${API_BASE_URL}/grantpermission`, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Impossible de charger les permissions");
      const data = await res.json();
      setPermissions(data.data || data || []);
    } catch (err) {
      console.error(err);
      setError("Erreur lors du chargement des permissions");
      setPermissions([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPermissions();
  }, []);

  return (
    <div className="p-6 min-h-screen overflow-y-auto bg-gray-50">
      <h2 className="text-2xl font-semibold mb-4">Permissions globales</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      {permissions.length === 0 ? (
        <p className="text-gray-500">Aucune permission accordée</p>
      ) : (
        <div className="space-y-3">
          {permissions.map((perm) => (
            <div
              key={perm.id}
              className="flex justify-between items-center p-4 bg-white border rounded-lg shadow-sm"
            >
              <div>
                <p className="font-medium text-gray-800">{perm.user?.login || "Utilisateur inconnu"}</p>
                <p className="text-sm text-gray-500">{PERMISSION_TYPES[perm.permission]}</p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs ${
                perm.permission === "GET" ? "bg-blue-100 text-blue-800" :
                perm.permission === "PATCH" ? "bg-yellow-100 text-yellow-800" :
                "bg-red-100 text-red-800"
              }`}>
                {perm.permission}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PermissionsGlobal;
