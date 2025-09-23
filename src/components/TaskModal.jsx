import React, { useState, useEffect } from 'react';
import { X, Upload, Image as ImageIcon } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import History from './History';
import Permissions from './Permissions';

const TaskModal = () => {
  const [newTask, setNewTask] = useState({ title: '', description: '', image: null });
  const [taskHistory, setTaskHistory] = useState([]);
  const [taskPermissions, setTaskPermissions] = useState([]);
  const [permissionForm, setPermissionForm] = useState({ userId: '', permission: 'GET' });
  const [activeTab, setActiveTab] = useState('details');
  const [message, setMessage] = useState(''); 
  const [errorMessage, setErrorMessage] = useState(''); 
  const [imagePreview, setImagePreview] = useState(null);

  const {
    showNewTaskModal, setShowNewTaskModal,
    selectedTask, setSelectedTask,
    setIsLoading, isLoading,
    API_BASE_URL, getAuthHeaders, setTasks, tasks
  } = useApp();

  // Fonction pour rafraîchir les tâches avec pagination
  const refreshTasks = async () => {
    try {
      // Utilisation de votre pagination backend existante
      const params = new URLSearchParams({
        page: '1',
        limit: '10',
        sortBy: 'description',
        order: 'asc'
      });

      const res = await fetch(`${API_BASE_URL}/tasks?${params}`, {
        headers: getAuthHeaders(),
      });
      
      if (res.ok) {
        const json = await res.json();
        
        // Adaptation selon votre structure de réponse backend
        const tasksArray = json?.data?.OMtasks || json?.data || json?.tasks || [];
        
        const mappedTasks = tasksArray.map((t) => ({
          id: t.id,
          title: t.titre,
          description: t.description,
          isCompleted: t.etat === "Termine",
          image: t.image || null,
        }));
        
        setTasks(mappedTasks);
      }
    } catch (err) {
      console.error('Erreur refresh tasks:', err);
    }
  };

  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const safeTaskHistory = Array.isArray(taskHistory) ? taskHistory : [];
  const safeTaskPermissions = Array.isArray(taskPermissions) ? taskPermissions : [];

  // Préremplir le formulaire si on édite une tâche
  useEffect(() => {
    if (selectedTask && showNewTaskModal) {
      setNewTask({
        title: selectedTask.titre || selectedTask.title || "",
        description: selectedTask.description || "",
        image: selectedTask.image || null
      });
      setImagePreview(selectedTask.image || null);
    } else if (!selectedTask && showNewTaskModal) {
      setNewTask({ title: '', description: '', image: null });
      setImagePreview(null);
    }
  }, [selectedTask, showNewTaskModal]);

  // Gestion de l'upload d'image
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validation du type de fichier
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Veuillez sélectionner un fichier image valide.');
      return;
    }

    // Validation de la taille (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('L\'image ne doit pas dépasser 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64Image = reader.result;
      setNewTask({ ...newTask, image: base64Image });
      setImagePreview(base64Image);
      setErrorMessage('');
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setNewTask({ ...newTask, image: null });
    setImagePreview(null);
  };

  // Validation du formulaire
  const validateForm = () => {
    if (!newTask.title.trim()) {
      setErrorMessage('Le titre est requis.');
      return false;
    }
    if (newTask.title.trim().length < 3) {
      setErrorMessage('Le titre doit contenir au moins 3 caractères.');
      return false;
    }
    return true;
  };

  // --- Ajouter une tâche ---
  const addTask = async () => {
    if (!validateForm()) return;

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
          titre: newTask.title.trim(),
          description: newTask.description.trim(),
          image: newTask.image || "",
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data?.message || 'Erreur lors de la création de la tâche');
        return;
      }

      await refreshTasks();
      setNewTask({ title: '', description: '', image: null });
      setImagePreview(null);
      setShowNewTaskModal(false);
      setMessage('Tâche créée avec succès.');
      
      // Effacer le message après 3 secondes
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error('Erreur addTask:', err);
      setErrorMessage('Impossible d\'ajouter la tâche.');
    } finally {
      setIsLoading(false);
    }
  };

  // --- Modifier une tâche ---
  const updateTask = async () => {
    if (!validateForm()) return;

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
          titre: newTask.title.trim(),
          description: newTask.description.trim(),
          image: newTask.image || ""
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data?.message || 'Erreur lors de la modification');
        return;
      }

      await refreshTasks();
      setShowNewTaskModal(false);
      setSelectedTask(null);
      setMessage('Tâche modifiée avec succès.');
      
      // Effacer le message après 3 secondes
      setTimeout(() => setMessage(''), 3000);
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
    } catch (err) { 
      console.error('Erreur historique:', err);
      setTaskHistory([]);
    }
  };

  // --- Permissions ---
  const fetchTaskPermissions = async (taskId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/grantpermission/${taskId}`, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        setTaskPermissions(Array.isArray(data) ? data : data.data || []);
      }
    } catch (err) { 
      console.error('Erreur permissions:', err);
      setTaskPermissions([]);
    }
  };

  const grantPermission = async () => {
    if (!selectedTask || !permissionForm.userId || !permissionForm.permission) {
      setErrorMessage('Veuillez remplir tous les champs de permission.');
      return;
    }

    try {
      setIsLoading(true);
      setMessage('');
      setErrorMessage('');

      const res = await fetch(`${API_BASE_URL}/grantpermission/${selectedTask.id}`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ 
          userId: parseInt(permissionForm.userId), 
          permission: permissionForm.permission 
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data?.message || "Impossible d'accorder la permission");
        return;
      }

      setPermissionForm({ userId: '', permission: 'GET' });
      setMessage('Permission accordée avec succès.');
      
      // Recharger les permissions
      fetchTaskPermissions(selectedTask.id);
      
      // Effacer le message après 3 secondes
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error('Erreur grantPermission:', err);
      setErrorMessage("Impossible d'accorder la permission.");
    } finally {
      setIsLoading(false);
    }
  };

  // Charger les données selon l'onglet actif
  useEffect(() => {
    if (selectedTask && !showNewTaskModal) {
      if (activeTab === 'history') {
        fetchTaskHistory(selectedTask.id);
      } else if (activeTab === 'permissions') {
        fetchTaskPermissions(selectedTask.id);
      }
    }
  }, [selectedTask, activeTab, showNewTaskModal]);

  // Effacer les messages d'erreur après 5 secondes
  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => setErrorMessage(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  return (
    <>
      {/* Messages */}
      {message && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded-md shadow-lg z-50">
          {message}
        </div>
      )}
      {errorMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded-md shadow-lg z-50">
          {errorMessage}
        </div>
      )}

      {/* Modal Création/Modification Tâche */}
      {showNewTaskModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white">
              <h3 className="text-lg font-semibold">
                {selectedTask ? "Modifier la tâche" : "Nouvelle tâche"}
              </h3>
              <button 
                onClick={() => { 
                  setShowNewTaskModal(false); 
                  setSelectedTask(null); 
                  setImagePreview(null);
                }}
                className="p-1 hover:bg-gray-100 rounded-full"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Titre */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Titre *
                </label>
                <input 
                  type="text" 
                  value={newTask.title} 
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} 
                  placeholder="Titre de la tâche" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea 
                  value={newTask.description} 
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })} 
                  placeholder="Description de la tâche (optionnel)" 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg h-24 resize-none focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent" 
                />
              </div>

              {/* Upload d'image */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Image
                </label>
                
                {/* Zone de drop ou sélection */}
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-pink-400 transition-colors">
                  {imagePreview ? (
                    <div className="space-y-4">
                      <img 
                        src={imagePreview} 
                        alt="Aperçu" 
                        className="mx-auto max-h-48 w-auto rounded-lg border shadow-sm"
                      />
                      <div className="flex justify-center gap-3">
                        <label className="cursor-pointer bg-pink-50 text-pink-600 px-4 py-2 rounded-lg hover:bg-pink-100 transition-colors">
                          <Upload size={16} className="inline mr-2" />
                          Changer l'image
                          <input 
                            type="file" 
                            accept="image/*" 
                            onChange={handleImageChange} 
                            className="hidden"
                          />
                        </label>
                        <button
                          onClick={removeImage}
                          type="button"
                          className="bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 transition-colors"
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <ImageIcon className="mx-auto h-12 w-12 text-gray-400 mb-3" />
                      <label className="cursor-pointer bg-pink-600 text-white px-6 py-2 rounded-lg hover:bg-pink-700 transition-colors inline-block">
                        <Upload size={16} className="inline mr-2" />
                        Sélectionner une image
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={handleImageChange} 
                          className="hidden"
                        />
                      </label>
                      <p className="text-xs text-gray-500 mt-2">
                        PNG, JPG, GIF jusqu'à 5MB
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="p-6 border-t bg-gray-50 flex justify-end gap-3 sticky bottom-0">
              <button 
                onClick={() => { 
                  setShowNewTaskModal(false); 
                  setSelectedTask(null); 
                  setImagePreview(null);
                }} 
                className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                disabled={isLoading}
              >
                Annuler
              </button>
              <button
                onClick={selectedTask ? updateTask : addTask}
                disabled={isLoading || !newTask.title.trim()}
                className="bg-pink-600 hover:bg-pink-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-8 py-2 rounded-lg transition-colors flex items-center gap-2"
              >
                {isLoading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                {selectedTask ? "Modifier" : "Créer"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Détails Tâche */}
      {selectedTask && !showNewTaskModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* En-tête */}
            <div className="p-6 border-b flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-start gap-4">
                  {selectedTask.image && (
                    <img 
                      src={selectedTask.image} 
                      alt={selectedTask.title || selectedTask.titre}
                      className="w-20 h-20 object-cover rounded-lg border shadow-sm flex-shrink-0"
                    />
                  )}
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {selectedTask.title || selectedTask.titre}
                    </h3>
                    {selectedTask.description && (
                      <p className="text-gray-600">
                        {selectedTask.description}
                      </p>
                    )}
                    <div className="mt-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        selectedTask.isCompleted || selectedTask.completed
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {selectedTask.isCompleted || selectedTask.completed ? 'Terminée' : 'En cours'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setSelectedTask(null)}
                className="p-1 hover:bg-gray-100 rounded-full ml-4"
              >
                <X size={20} />
              </button>
            </div>

            {/* Onglets */}
            <div className="flex border-b bg-gray-50">
              <button 
                onClick={() => setActiveTab('history')} 
                className={`px-6 py-3 font-medium transition-colors ${
                  activeTab === 'history'
                    ? 'border-b-2 border-pink-500 text-pink-600 bg-white' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Historique
              </button>
              <button 
                onClick={() => setActiveTab('permissions')} 
                className={`px-6 py-3 font-medium transition-colors ${
                  activeTab === 'permissions'
                    ? 'border-b-2 border-pink-500 text-pink-600 bg-white' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Permissions
              </button>
            </div>

            {/* Contenu des onglets */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-6">
                {activeTab === 'history' && (
                  <div>
                    <h4 className="text-lg font-medium text-gray-900 mb-4">Historique des modifications</h4>
                    {isLoading ? (
                      <div className="text-center py-8">
                        <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-pink-500"></div>
                        <p className="mt-2 text-gray-600">Chargement de l'historique...</p>
                      </div>
                    ) : safeTaskHistory.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-gray-500">Aucun historique disponible</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {safeTaskHistory.map((entry, i) => (
                          <div key={i} className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg border">
                            <div className="w-2 h-2 bg-pink-500 rounded-full mt-2 flex-shrink-0"></div>
                            <div className="flex-1">
                              <div className="font-medium text-gray-900">
                                {entry.action || 'Création'}
                              </div>
                              <div className="text-sm text-gray-600 mt-1">
                                {entry.user?.login || entry.user?.nom || 'Utilisateur inconnu'}
                              </div>
                              <div className="text-xs text-gray-500 mt-1">
                                {new Date(entry.modifiedAt || entry.createdAt).toLocaleString('fr-FR')}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'permissions' && (
                  <div>
                    <h4 className="text-lg font-medium text-gray-900 mb-4">Gestion des permissions</h4>
                    
                    {/* Formulaire d'ajout de permission */}
                    <div className="bg-gray-50 p-4 rounded-lg mb-6">
                      <h5 className="font-medium text-gray-900 mb-3">Accorder une permission</h5>
                      <div className="flex gap-3">
                        <input 
                          type="number" 
                          placeholder="ID utilisateur" 
                          value={permissionForm.userId} 
                          onChange={(e) => setPermissionForm({...permissionForm, userId: e.target.value})} 
                          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent" 
                        />
                        <select 
                          value={permissionForm.permission} 
                          onChange={(e) => setPermissionForm({...permissionForm, permission: e.target.value})} 
                          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                        >
                          <option value="GET">Lecture</option>
                          <option value="PATCH">Modification</option>
                          <option value="DELETE">Suppression</option>
                        </select>
                        <button 
                          onClick={grantPermission} 
                          disabled={isLoading || !permissionForm.userId} 
                          className="bg-pink-600 hover:bg-pink-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg transition-colors"
                        >
                          Accorder
                        </button>
                      </div>
                    </div>

                    {/* Liste des permissions existantes */}
                    {isLoading ? (
                      <div className="text-center py-8">
                        <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-pink-500"></div>
                        <p className="mt-2 text-gray-600">Chargement des permissions...</p>
                      </div>
                    ) : safeTaskPermissions.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-gray-500">Aucune permission accordée</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {safeTaskPermissions.map((perm) => (
                          <div key={perm.id} className="flex justify-between items-center bg-white border p-4 rounded-lg">
                            <div>
                              <p className="font-medium text-gray-900">
                                {perm.user?.login || perm.user?.nom || "Utilisateur inconnu"}
                              </p>
                              <p className="text-sm text-gray-600">
                                ID: {perm.user?.id} - Permission: {perm.permission}
                              </p>
                            </div>
                            <div className="flex items-center">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                perm.permission === 'GET' ? 'bg-blue-100 text-blue-800' :
                                perm.permission === 'PATCH' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {perm.permission === 'GET' ? 'Lecture' :
                                 perm.permission === 'PATCH' ? 'Modification' :
                                 'Suppression'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TaskModal;