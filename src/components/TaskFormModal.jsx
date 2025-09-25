import React, { useState, useEffect } from 'react';
import { X, Send, Upload, Trash2 } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { usePaginator } from './usePaginator';
import AudioRecorder from './AudioRecorder';

const TaskFormModal = ({ task }) => {
  const {
    setShowNewTaskModal,
    setIsLoading,
    isLoading,
    setSelectedTask
  } = useApp();

  const { addItem, updateItem, refresh } = usePaginator(1, 4);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [audioBlob, setAudioBlob] = useState(null);

  useEffect(() => {
    if (task) {
      setTitle(task.title || task.titre || '');
      setDescription(task.description || '');
      setImage(null);
      setImagePreview(task.image || null);
      setAudioBlob(null);
    } else {
      setTitle('');
      setDescription('');
      setImage(null);
      setImagePreview(null);
      setAudioBlob(null);
    }
  }, [task]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
  };

  const handleSubmit = async () => {
    if (!title.trim()) return alert("Le titre est obligatoire");

    try {
      setIsLoading(true);

      const taskData = {
        titre: title.trim(),
        description: description.trim(),
        image,
        audio: audioBlob
      };

      if (task) {
        await updateItem(task.id, taskData); // update
      } else {
        await addItem(taskData); // create
      }

      setTimeout(() => {
        setShowNewTaskModal(false);
        setSelectedTask(null);
      }, 500);

    } catch (err) {
      console.error('Erreur:', err);
      alert('Erreur lors de la création ou mise à jour');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setShowNewTaskModal(false);
    setSelectedTask(null);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col">

        {/* En-tête */}
        <div className="flex items-center justify-between p-6 border-b bg-pink-400">
          <h3 className="text-xl font-semibold text-gray-800">
            {task ? "Modifier la tâche" : "Nouvelle tâche"}
          </h3>
          <button
            onClick={handleCancel}
            className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-gray-700 rounded-full hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* Contenu */}
        <div className="p-6 space-y-6 flex-1 overflow-y-auto">

          {/* Titre */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">Titre *</label>
            <input
              type="text"
              placeholder="Ex: Finaliser le rapport"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              disabled={isLoading}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">Description</label>
            <textarea
              placeholder="Décrivez votre tâche..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none"
              disabled={isLoading}
            />
          </div>

          {/* Image */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">Image (optionnel)</label>
            {imagePreview ? (
              <div className="relative group">
                <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover rounded-xl border-2 border-gray-200" />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 rounded-xl flex items-center justify-center transition">
                  <button onClick={removeImage} className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600">
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-pink-400 transition">
                <Upload size={30} className="mx-auto mb-2 text-gray-500" />
                <p className="text-gray-600">Glissez-déposez une image ou cliquez pour choisir</p>
                <label className="inline-block mt-2 px-4 py-2 bg-pink-500 text-white rounded-lg cursor-pointer hover:bg-pink-600">
                  Choisir une image
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" disabled={isLoading} />
                </label>
                <p className="text-xs text-gray-400 mt-2">Formats : JPG, PNG, GIF, WebP (max 5MB)</p>
              </div>
            )}
          </div>

          {/* Audio */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">Message vocal (optionnel)</label>
            <AudioRecorder onAudioChange={setAudioBlob} initialAudio={null} />
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 p-6 border-t bg-gray-50">
          <button
            onClick={handleCancel}
            className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-100"
            disabled={isLoading}
          >
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading || !title.trim()}
            className={`px-8 py-3 bg-pink-500 text-white rounded-xl hover:bg-pink-600 flex items-center gap-2 ${
              isLoading ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Création...
              </div>
            ) : (
              <>
                <Send size={16} /> Créer
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskFormModal;
