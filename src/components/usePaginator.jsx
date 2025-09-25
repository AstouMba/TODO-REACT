import { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";

export function usePaginator(initialPage = 1, initialLimit = 6) {
  const { API_BASE_URL, getAuthHeaders } = useApp();

  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  const [items, setItems] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
const [search, setSearch] = useState("");
const [total, setTotal] = useState(0);

const fetchItems = async (searchQuery = "") => {
  try {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      sortBy: 'description',
      order: 'asc',
      ...(searchQuery && { search: searchQuery.trim() })
    });

    const res = await fetch(`${API_BASE_URL}/api/tasks?${params}`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();

    if (res.ok && data.data) {
      const tasksArray = data.data.AMtasks || data.data || [];
      const mappedTasks = tasksArray.map((t) => ({
        id: t.id,
        title: t.titre,
        description: t.description,
        isCompleted: t.etat === "Termine",
        image: t.image ? (t.image.startsWith('http') ? t.image : `${API_BASE_URL}${t.image}`) : null,
        audio: t.audio || null,
      }));
      setItems(mappedTasks);
      setTotalPages(data.data.AMtotalPage || 1);
      setTotal(data.data.AMtotal || 0);
    }
  } catch (err) {
    console.error("Erreur pagination :", err);
  }
};

  useEffect(() => {
    fetchItems(search);
  }, [page, limit, refreshKey, search]);

  const refresh = () => setRefreshKey(prev => prev + 1);

  const addItem = async (newItem) => {
    try {
      const formData = new FormData();
      formData.append('titre', newItem.titre);
      formData.append('description', newItem.description || '');

      if (newItem.image) {
        formData.append('image', newItem.image);
      }

      if (newItem.audio) {
        formData.append('audio', newItem.audio);
      }

      const res = await fetch(`${API_BASE_URL}/api/tasks`, {
        method: 'POST',
        headers: getAuthHeadersForFormData(), // Utiliser la nouvelle fonction
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || `Erreur ${res.status}`);
      }

      const data = await res.json();
      refresh();
      return data;
    } catch (err) {
      console.error('Erreur création tâche:', err);
      throw err;
    }
  };
 const updateItem = async (taskId, updateData) => {
    try {
      const formData = new FormData();
      if (updateData.titre) {
        formData.append('titre', updateData.titre);
      }
      if (updateData.description !== undefined) {
        formData.append('description', updateData.description);
      }

      if (updateData.image) {
        formData.append('image', updateData.image);
      }

      if (updateData.audio) {
        formData.append('audio', updateData.audio);
      }

      const res = await fetch(`${API_BASE_URL}/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: getAuthHeadersForFormData(), // Utiliser la nouvelle fonction
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || `Erreur ${res.status}`);
      }

      const data = await res.json();
      refresh();
      return data;
    } catch (err) {
      console.error('Erreur mise à jour tâche:', err);
      throw err;
    }
  };


  return {
    page,
    setPage,
    limit,
    setLimit,
    items,
    setItems,
    totalPages,
    setTotalPages,
    total,
    setTotal,
    refresh,
    addItem,
    updateItem,
    search,
    setSearch,
  };
}




