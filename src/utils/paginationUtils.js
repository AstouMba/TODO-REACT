// src/utils/paginationUtils.js

/**
 * Construit les paramètres URL pour la pagination backend
 */
export const buildPaginationParams = ({
  page = 1,
  limit = 10,
  sortBy = 'description',
  order = 'asc',
  search = '',
  filters = {}
} = {}) => {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
    sortBy,
    order
  });

  // Ajout du paramètre de recherche si présent
  if (search && search.trim()) {
    params.append('search', search.trim());
  }

  // Ajout des filtres additionnels
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      params.append(key, value.toString());
    }
  });

  return params.toString();
};

/**
 * Parse la réponse de pagination du backend
 */
export const parsePaginationResponse = (response) => {
  // Adaptation selon votre structure de réponse
  const data = response?.data || response;
  
  return {
    // Données
    items: data?.OMtasks || data?.tasks || data?.data || [],
    
    // Métadonnées de pagination
    currentPage: data?.OMcurrentPage || data?.currentPage || 1,
    totalItems: data?.OMtotal || data?.total || 0,
    totalPages: data?.OMtotalPage || data?.totalPages || 0,
    itemsPerPage: data?.OMlimit || data?.limit || 10,
    hasNextPage: data?.OMhasNextPage || data?.hasNextPage || false,
    hasPrevPage: data?.OMhasPrevPage || data?.hasPrevPage || false,
    
    // Métadonnées additionnelles si disponibles
    startIndex: data?.OMstartIndex || data?.startIndex || 0,
    endIndex: data?.OMendIndex || data?.endIndex || 0
  };
};

/**
 * Génère les numéros de pages à afficher dans la pagination
 */
export const generatePageNumbers = (currentPage, totalPages, maxVisible = 5) => {
  if (totalPages <= maxVisible) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const half = Math.floor(maxVisible / 2);
  let start = Math.max(currentPage - half, 1);
  let end = Math.min(start + maxVisible - 1, totalPages);

  // Ajustement si on est près de la fin
  if (end - start + 1 < maxVisible) {
    start = Math.max(end - maxVisible + 1, 1);
  }

  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
};

/**
 * Calcul des informations d'affichage de la pagination
 */
export const calculatePaginationInfo = (currentPage, itemsPerPage, totalItems) => {
  const startItem = Math.max((currentPage - 1) * itemsPerPage + 1, 1);
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);
  
  return {
    startItem,
    endItem,
    totalItems,
    showing: `${startItem}-${endItem} sur ${totalItems}`
  };
};

/**
 * Hook personnalisé pour la gestion de la pagination
 */
import { useState, useCallback } from 'react';

export const usePagination = (initialConfig = {}) => {
  const [config, setConfig] = useState({
    page: 1,
    limit: 10,
    sortBy: 'description',
    order: 'asc',
    search: '',
    ...initialConfig
  });

  const [paginationData, setPaginationData] = useState({
    currentPage: 1,
    totalItems: 0,
    totalPages: 0,
    itemsPerPage: 3,
    hasNextPage: false,
    hasPrevPage: false
  });

  // Mise à jour de la page
  const goToPage = useCallback((page) => {
    setConfig(prev => ({ ...prev, page }));
  }, []);

  // Page suivante
  const nextPage = useCallback(() => {
    if (paginationData.hasNextPage) {
      goToPage(paginationData.currentPage + 1);
    }
  }, [paginationData.hasNextPage, paginationData.currentPage, goToPage]);

  // Page précédente
  const prevPage = useCallback(() => {
    if (paginationData.hasPrevPage) {
      goToPage(paginationData.currentPage - 1);
    }
  }, [paginationData.hasPrevPage, paginationData.currentPage, goToPage]);

  // Première page
  const firstPage = useCallback(() => {
    goToPage(1);
  }, [goToPage]);

  // Dernière page
  const lastPage = useCallback(() => {
    goToPage(paginationData.totalPages);
  }, [paginationData.totalPages, goToPage]);

  // Mise à jour de la recherche
  const updateSearch = useCallback((search) => {
    setConfig(prev => ({ ...prev, search, page: 1 }));
  }, []);

  // Mise à jour du tri
  const updateSort = useCallback((sortBy, order = 'asc') => {
    setConfig(prev => ({ ...prev, sortBy, order, page: 1 }));
  }, []);

  // Mise à jour de la limite
  const updateLimit = useCallback((limit) => {
    setConfig(prev => ({ ...prev, limit, page: 1 }));
  }, []);

  // Génération des paramètres URL
  const getUrlParams = useCallback(() => {
    return buildPaginationParams(config);
  }, [config]);

  // Mise à jour des données de pagination
  const updatePaginationData = useCallback((response) => {
    const parsedData = parsePaginationResponse(response);
    setPaginationData(parsedData);
    return parsedData;
  }, []);

  return {
    // Configuration actuelle
    config,
    
    // Données de pagination
    paginationData,
    
    // Actions
    goToPage,
    nextPage,
    prevPage,
    firstPage,
    lastPage,
    updateSearch,
    updateSort,
    updateLimit,
    
    // Utilitaires
    getUrlParams,
    updatePaginationData,
    
    // États calculés
    canGoNext: paginationData.hasNextPage,
    canGoPrev: paginationData.hasPrevPage,
    pageNumbers: generatePageNumbers(paginationData.currentPage, paginationData.totalPages),
    paginationInfo: calculatePaginationInfo(paginationData.currentPage, paginationData.itemsPerPage, paginationData.totalItems)
  };
};