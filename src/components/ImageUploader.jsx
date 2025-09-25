// src/components/ImageUploader.jsx
import React, { useState } from "react";
import { Upload, Trash2 } from "lucide-react";

const ImageUploader = ({ onImageChange, onCancel, onSubmit, isLoading }) => {
  const [previewImage, setPreviewImage] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [dragOver, setDragOver] = useState(false);

  const processImageFile = (file) => {
    if (!file) return;

    // Validation type
    if (!file.type.startsWith("image/")) {
      setErrorMessage("Veuillez sélectionner un fichier image valide");
      return;
    }

    // Validation taille max
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("L'image ne doit pas dépasser 5MB");
      return;
    }

    setErrorMessage("");
    onImageChange(file);

    // Aperçu
    const reader = new FileReader();
    reader.onloadend = () => setPreviewImage(reader.result);
    reader.readAsDataURL(file);
  };

  const handleImageChange = (e) => {
    processImageFile(e.target.files[0]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    processImageFile(e.dataTransfer.files[0]);
  };

  const removeImage = () => {
    setPreviewImage(null);
    onImageChange(null);
  };

  return (
    <div className="space-y-4">
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded">
          {errorMessage}
        </div>
      )}

      {previewImage ? (
        <div className="relative group">
          <img
            src={previewImage}
            alt="Aperçu"
            className="w-full h-48 object-cover rounded-xl border border-gray-300"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20 opacity-0 group-hover:opacity-100 transition">
            <button
              onClick={removeImage}
              className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
              disabled={isLoading}
            >
              <Trash2 size={20} />
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
            dragOver
              ? "bg-pink-100 border-pink-500"
              : "border-gray-300 hover:border-pink-400"
          }`}
        >
          <Upload size={30} className="mx-auto mb-2 text-gray-500" />
          <p className="text-gray-600">Glissez-déposez une image ici ou cliquez pour sélectionner</p>
          <label className="inline-block mt-2 px-4 py-2 bg-pink-500 text-white rounded-lg cursor-pointer">
            Choisir une image
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
              disabled={isLoading}
            />
          </label>
          <p className="text-xs text-gray-400 mt-2">
            Formats supportés : JPG, PNG, GIF, WebP (max 5MB)
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-3 mt-4">
        <button
          onClick={onCancel}
          className="px-6 py-2 œborder border-gray-300 rounded-lg hover:bg-gray-100"
          disabled={isLoading}
        >
          Annuler
        </button>
        <button
          onClick={onSubmit}
          className={`px-6 py-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-lg flex items-center gap-2 ${
            isLoading ? "opacity-50 cursor-not-allowed" : ""
          }`}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Chargement...
            </>
          ) : (
            "Créer"
          )}
        </button>
      </div>
    </div>
  );
};

export default ImageUploader;
