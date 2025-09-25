import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../hooks/useApp';

const PERMISSION_TYPES = {
  GET: 'Lecture',
  PATCH: 'Modification',
  DELETE: 'Suppression'
};

const TaskDetailModal = ({ task }) => {
  const { setSelectedTask, API_BASE_URL, getAuthHeaders, isLoading, setIsLoading } = useApp();
  const [activeTab, setActiveTab] = useState('history'); 
  const [taskHistory, setTaskHistory] = useState([]);
  const [taskPermissions, setTaskPermissions] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [permissionType, setPermissionType] = useState('GET');
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // --- Historique ---
  useEffect(() => {
    if (!task) return;
    const fetchHistory = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/historique/${task.id}/historique`, { headers: getAuthHeaders() });
        const data = await res.json();
        setTaskHistory(Array.isArray(data.data) ? data.data : data);
      } catch (err) {
        console.error(err);
        setTaskHistory([]);
      }
    };
    fetchHistory();
  }, [task]);

  // --- Permissions ---
  useEffect(() => {
    if (!task) return;
    const fetchPermissions = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/grantpermission/${task.id}/permissions`, { headers: getAuthHeaders() });
        const data = await res.json();
        setTaskPermissions(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        setTaskPermissions([]);
      }
    };
    fetchPermissions();
  }, [task]);

  // --- Liste des utilisateurs ---
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/users`, { headers: getAuthHeaders() });
        const data = await res.json();
        setAllUsers(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        setAllUsers([]);
      }
    };
    fetchUsers();
  }, []);

  // --- Sélection utilisateur ---
  const toggleUser = (id) => {
    setSelectedUsers(prev => prev.includes(id) ? prev.filter(uid => uid !== id) : [...prev, id]);
  };

  // --- Attribuer permissions ---
  const grantPermissions = async () => {
    if (selectedUsers.length === 0) return setErrorMessage("Sélectionnez au moins un utilisateur");
    try {
      setIsLoading(true);
      setMessage('');
      setErrorMessage('');

      const results = [];
      for (const userId of selectedUsers) {
        const res = await fetch(`${API_BASE_URL}/grantpermission/${task.id}`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({ userId, permission: permissionType })
        });
        const data = await res.json();
        results.push(...(Array.isArray(data) ? data : [data]));
      }

      setTaskPermissions(results);
      setSelectedUsers([]);
      setMessage("Permissions accordées");
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error(err);
      setErrorMessage("Erreur lors de l'attribution des permissions");
    } finally {
      setIsLoading(false);
    }
  };

  if (!task) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-auto p-6 flex flex-col">

        {/* Messages */}
        {message && <div className="bg-green-100 text-green-700 px-4 py-2 rounded mb-2">{message}</div>}
        {errorMessage && <div className="bg-red-100 text-red-700 px-4 py-2 rounded mb-2">{errorMessage}</div>}

        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">{task.title}</h3>
          <button onClick={() => setSelectedTask(null)}><X /></button>
        </div>

        {/* Description */}
        {task.description && <p className="mb-4">{task.description}</p>}

        {/* Tabs */}
        <div className="flex border-b mb-4">
          <button
            className={`px-4 py-2 ${activeTab === 'history' ? 'border-b-2 border-pink-500 text-pink-600' : 'text-gray-500'}`}
            onClick={() => setActiveTab('history')}
          >
            Historique
          </button>
          <button
            className={`px-4 py-2 ${activeTab === 'permissions' ? 'border-b-2 border-pink-500 text-pink-600' : 'text-gray-500'}`}
            onClick={() => setActiveTab('permissions')}
          >
            Permissions
          </button>
        </div>

        {/* Contenu onglets */}
        <div className="flex-1 overflow-auto">
          {activeTab === 'history' && (
            taskHistory.length === 0 ? <p>Aucun historique</p> :
            <div className="space-y-2">
              {taskHistory.map((h,i) => (
                <div key={i} className="border p-2 rounded">
                  <p className="font-medium">{h.action || "Action inconnue"}</p>
                  <p className="text-xs text-gray-500">{new Date(h.modifiedAt || h.createdAt).toLocaleString()}</p>
                  <p className="text-sm text-gray-600">{h.user?.login || "Utilisateur inconnu"}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'permissions' && (
            <div>
              <div className="mb-2">
                <h5 className="font-medium">Accorder des permissions</h5>
                <div className="flex flex-wrap gap-2">
                  {allUsers.map(u => u.id !== task.userId && (
                    <label key={u.id} className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded cursor-pointer">
                      <input type="checkbox" checked={selectedUsers.includes(u.id)} onChange={() => toggleUser(u.id)} />
                      {u.login || u.nom}
                    </label>
                  ))}
                </div>
                <select value={permissionType} onChange={e=>setPermissionType(e.target.value)} className="mt-2 px-2 py-1 border rounded">
                  <option value="GET">Lecture</option>
                  <option value="PATCH">Modification</option>
                  <option value="DELETE">Suppression</option>
                </select>
                <button onClick={grantPermissions} className="ml-2 px-4 py-1 bg-pink-600 text-white rounded">Accorder</button>
              </div>

              {/* Permissions déjà accordées */}
              {taskPermissions.length === 0 ? <p>Aucune permission accordée</p> :
                <div className="space-y-2">
                  {taskPermissions.map(p => (
                    <div key={p.id} className="flex justify-between items-center p-2 border rounded">
                      <div>
                        <p className="font-medium">{p.user?.login || "Utilisateur inconnu"}</p>
                        <p className="text-xs text-gray-500">{PERMISSION_TYPES[p.permission]}</p>
                      </div>
                    </div>
                  ))}
                </div>
              }
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskDetailModal;
