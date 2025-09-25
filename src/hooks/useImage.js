// src/hooks/useImage.js
import { useState, useCallback } from 'react';
import { validateImage, ERROR_MESSAGES } from '../utils/constants';

export const useImage = () => {
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageError, setImageError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Fonction pour traiter le fichier image
  const processImage = useCallback((file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = () => {
        resolve(reader.result);
      };
      
      reader.onerror = () => {
        reject(new Error('Erreur lors de la lecture du fichier'));
      };
      
      reader.readAsDataURL(file);
    });
  }, []);

  // Fonction pour gérer la sélection d'image
  const handleImageSelect = useCallback(async (file) => {
    if (!file) {
      clearImage();
      return;
    }

    setIsProcessing(true);
    setImageError('');

    try {
      // Validation du fichier
      const validationErrors = validateImage(file);
      if (validationErrors.length > 0) {
        setImageError(validationErrors[0]);
        setIsProcessing(false);
        return;
      }

      // Traitement de l'image
      const base64Image = await processImage(file);
      
      setImage(base64Image);
      setImagePreview(base64Image);
      setImageError('');
    } catch (error) {
      console.error('Erreur processImage:', error);
      setImageError('Impossible de traiter l\'image');
    } finally {
      setIsProcessing(false);
    }
  }, [processImage]);

  // Fonction pour gérer le changement d'input file
  const handleImageChange = useCallback((event) => {
    const file = event.target.files[0];
    handleImageSelect(file);
  }, [handleImageSelect]);

  // Fonction pour effacer l'image
  const clearImage = useCallback(() => {
    setImage(null);
    setImagePreview(null);
    setImageError('');
  }, []);

  // Fonction pour définir une image existante (pour l'édition)
  const setExistingImage = useCallback((imageUrl) => {
    setImage(imageUrl);
    setImagePreview(imageUrl);
    setImageError('');
  }, []);

  // Fonction pour valider si une image est présente
  const hasImage = Boolean(image);

  // Fonction pour obtenir les données de l'image pour l'API
  const getImageData = useCallback(() => {
    return image;
  }, [image]);

  // Fonction utilitaire pour créer un input file invisible
  const createFileInput = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.style.display = 'none';
    
    input.addEventListener('change', (e) => {
      handleImageChange(e);
      document.body.removeChild(input);
    });
    
    return input;
  }, [handleImageChange]);

  // Fonction pour ouvrir le sélecteur de fichier programmatiquement
  const openFileSelector = useCallback(() => {
    const input = createFileInput();
    document.body.appendChild(input);
    input.click();
  }, [createFileInput]);

  return {
    // États
    image,
    imagePreview,
    imageError,
    isProcessing,
    hasImage,
    
    // Actions
    handleImageSelect,
    handleImageChange,
    clearImage,
    setExistingImage,
    openFileSelector,
    getImageData
  };
};