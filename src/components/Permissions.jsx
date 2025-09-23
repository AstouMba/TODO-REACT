import React, { useEffect, useState } from "react";
import { PERMISSION_TYPES } from "../utils/constants";
import { useApp } from "../hooks/useApp";

const Permissions = ({ taskId }) => {
  const { API_BASE_URL, getAuthHeaders, isLoading, setIsLoading } = useApp();
  const [permissions, setPermissions] = useState([]);
  const [error, setError] = useState("");

  const fetchPermissions = async () => {
    try {
      setIsLoading(true);
      setError("");
      const res = await fetch(`${API_BASE_URL}/grantpermission/${taskId}`, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Impossible de charger les permissions");
      const data = await res.json();
      setPermissions(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      console.error(err);
      setError("Erreur lors du chargement des permissions");
      setPermissions([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (taskId) fetchPermissions();
  }, [taskId]);

  return (
    <div className="space-y-2">
      {error && <p className="text-red-500">{error}</p>}
      {permissions.length === 0 ? (
        <p className="text-gray-500">Aucune permission accordée</p>
      ) : (
        permissions.map((perm) => (
          <div key={perm.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
            <div>
              <p className="font-medium">{perm.user?.login || "Utilisateur inconnu"}</p>
              <p className="text-sm text-gray-500">{PERMISSION_TYPES[perm.permission]}</p>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default Permissions;
