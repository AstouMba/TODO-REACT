import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../hooks/useApp';

const TaskModal = () => {
  const [newTask, setNewTask] = useState({ title: '', description: '', image: null });
  const [taskHistory, setTaskHistory] = useState([]);
  const [permissionForm, setPermissionForm] = useState({ userId: '', permission: 'GET' });
  const [activeTab, setActiveTab] = useState('details');
  const [message, setMessage] = useState(''); 
  const [errorMessage, setErrorMessage] = useState(''); 

  const {
    showNewTaskModal, setShowNewTaskModal,
    selectedTask, setSelectedTask,
    setIsLoading, isLoading,
    API_BASE_URL, getAuthHeaders, setTasks, tasks
  } = useApp();

  // Fonction pour rafraîchir les tâches avec pagination
  const refreshTasks = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/tasks?page=1&limit=10&sortBy=description&order=asc`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const json = await res.json();
        const tasksArray = json?.data?.OMtasks || [];
        const mappedTasks = tasksArray.map((t) => ({
          id: t.id,
          title: t.titre,
          description: t.description,
          isCompleted: t.etat === "Termine",
        }));
        setTasks(mappedTasks);
      }
    } catch (err) {
      console.error('Erreur refresh tasks:', err);
    }
  };

  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const safeTaskHistory = Array.isArray(taskHistory) ? taskHistory : [];

  // Préremplir le formulaire si on édite une tâche
  useEffect(() => {
    if (selectedTask && showNewTaskModal) {
      setNewTask({
        title: selectedTask.titre || selectedTask.title || "",
        description: selectedTask.description || "",
        image: selectedTask.image || null
      });
    } else if (!selectedTask && showNewTaskModal) {
      setNewTask({ title: '', description: '', image: null });
    }
  }, [selectedTask, showNewTaskModal]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setNewTask({ ...newTask, image: reader.result });
    reader.readAsDataURL(file);
  };

  // --- Ajouter une tâche ---
  const addTask = async () => {
    if (!newTask.title.trim()) {
      setMessage('Le titre est requis.');
      return;
    }

    try {
      setIsLoading(true);
      setMessage('');
      setErrorMessage('');

      const response = await fetch(`${API_BASE_URL}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          titre: newTask.title,
          description: newTask.description,
          image: newTask.image || "",
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data?.message || 'Erreur lors de la création de la tâche');
        return;
      }

      await refreshTasks(); // Rafraîchir la liste avec pagination

      setNewTask({ title: '', description: '', image: null });
      setShowNewTaskModal(false);
      setMessage('Tâche créée avec succès.');
    } catch (err) {
      console.error('Erreur addTask:', err);
      setErrorMessage('Impossible d\'ajouter la tâche.');
    } finally {
      setIsLoading(false);
    }
  };

  // --- Modifier une tâche ---
  const updateTask = async () => {
    if (!newTask.title.trim()) {
      setMessage('Le titre est requis.');
      return;
    }

    try {
      setIsLoading(true);
      setMessage('');
      setErrorMessage('');

      const response = await fetch(`${API_BASE_URL}/tasks/${selectedTask.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          titre: newTask.title,
          description: newTask.description,
          image: newTask.image || ""
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data?.message || 'Erreur lors de la modification');
        return;
      }

      await refreshTasks(); // Rafraîchir la liste avec pagination

      setShowNewTaskModal(false);
      setSelectedTask(null);
      setMessage('Tâche modifiée avec succès.');
    } catch (err) {
      console.error('Erreur updateTask:', err);
      setErrorMessage('Impossible de modifier la tâche.');
    } finally {
      setIsLoading(false);
    }
  };

  // --- Historique ---
  const fetchTaskHistory = async (taskId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/tasks/${taskId}/historique`, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        setTaskHistory(Array.isArray(data) ? data : data.data || []);
      }
    } catch (err) { console.error(err); }
  };

  // --- Permissions ---
  const grantPermission = async () => {
    if (!selectedTask || !permissionForm.userId || !permissionForm.permission) {
      setMessage('Veuillez remplir tous les champs de permission.');
      return;
    }

    try {
      setIsLoading(true);
      setMessage('');
      setErrorMessage('');

      const res = await fetch(`${API_BASE_URL}/grantpermission/${selectedTask.id}`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ userId: parseInt(permissionForm.userId), permission: permissionForm.permission })
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data?.message || 'Impossible d’accorder la permission');
        return;
      }

      setPermissionForm({ userId: '', permission: 'GET' });
      setMessage('Permission accordée avec succès.');
    } catch (err) {
      console.error('Erreur grantPermission:', err);
      setErrorMessage('Impossible d’accorder la permission.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (selectedTask && activeTab === 'history') fetchTaskHistory(selectedTask.id);
  }, [selectedTask, activeTab]);

  return (
    <>
      {/* Messages */}
      {message && <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-green-200 text-green-900 px-4 py-2 rounded-md shadow-md z-50">{message}</div>}
      {errorMessage && <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-red-200 text-red-900 px-4 py-2 rounded-md shadow-md z-50">{errorMessage}</div>}

      {/* Modal Création/Modification Tâche */}
      {showNewTaskModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="p-6 border-b flex justify-between items-center">
              <h3 className="text-lg font-semibold">{selectedTask ? "Modifier la tâche" : "Nouvelle tâche"}</h3>
              <button onClick={() => { setShowNewTaskModal(false); setSelectedTask(null); }}>
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <input type="text" value={newTask.title} onChange={e => setNewTask({ ...newTask, title: e.target.value })} placeholder="Titre" className="w-full px-4 py-3 border rounded-lg" />
              <textarea value={newTask.description} onChange={e => setNewTask({ ...newTask, description: e.target.value })} placeholder="Description" className="w-full px-4 py-3 border rounded-lg h-20 resize-none" />
              <input type="file" accept="image/*" onChange={handleImageChange} className="w-full px-4 py-2 border rounded-lg" />

              {/* Aperçu image si présente */}
              {newTask.image && (
                <div className="mt-3 flex flex-col items-start gap-2">
                  <img src={newTask.image} alt="aperçu" className="w-24 h-24 object-cover rounded-md border" />
                  <button onClick={() => setNewTask({ ...newTask, image: null })} className="text-red-500 text-sm">Supprimer l’image</button>
                </div>
              )}
            </div>
            <div className="p-6 border-t flex justify-end gap-3">
              <button onClick={() => { setShowNewTaskModal(false); setSelectedTask(null); }} className="px-4 py-2">Annuler</button>
              <button
                onClick={selectedTask ? updateTask : addTask}
                disabled={isLoading || !newTask.title.trim()}
                className="bg-pink-600 hover:bg-pink-700 text-white px-6 py-2 rounded-lg"
              >
                {selectedTask ? "Modifier" : "Créer"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Détails Tâche */}
      {selectedTask && !showNewTaskModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-96 overflow-auto">
            <div className="p-6 border-b flex justify-between">
              <div>
                <h3 className="font-semibold">{selectedTask.title || selectedTask.titre}</h3>
                <p className="text-sm text-gray-600">{selectedTask.description}</p>
              </div>
              <button onClick={() => setSelectedTask(null)}><X size={20} /></button>
            </div>

            <div className="flex border-b">
              <button onClick={() => setActiveTab('history')} className={`px-6 py-3 ${activeTab==='history'?'border-b-2 border-blue-600':'text-gray-600'}`}>Historique</button>
              <button onClick={() => setActiveTab('permissions')} className={`px-6 py-3 ${activeTab==='permissions'?'border-b-2 border-blue-600':'text-gray-600'}`}>Permissions</button>
            </div>

            <div className="p-6 max-h-80 overflow-y-auto">
              {activeTab==='history' && (
                safeTaskHistory.length === 0 ? <p>Aucun historique disponible</p> :
                safeTaskHistory.map((entry,i)=>(
                  <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-2 h-2 bg-pink-500 rounded-full mt-2"></div>
                    <div>
                      <div className="font-medium">{entry.action||'Création'}</div>
                      <div className="text-xs text-gray-500">{new Date(entry.createdAt).toLocaleString()}</div>
                    </div>
                  </div>
                ))
              )}
              {activeTab==='permissions' && (
                <div className="space-y-4">
                  <input type="number" placeholder="ID utilisateur" value={permissionForm.userId} onChange={e=>setPermissionForm({...permissionForm,userId:e.target.value})} className="px-4 py-3 border rounded-lg w-full" />
                  <select value={permissionForm.permission} onChange={e=>setPermissionForm({...permissionForm,permission:e.target.value})} className="px-4 py-3 border rounded-lg w-full">
                    <option value="GET">Lecture</option>
                    <option value="PATCH">Modification</option>
                    {/* <option value="DELETE">Suppression</option> */}
                  </select>
                  <button onClick={grantPermission} disabled={isLoading||!permissionForm.userId} className="bg-pink-600 hover:bg-pink-700 text-white px-6 py-2 rounded-lg w-full">Accorder</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TaskModal;
