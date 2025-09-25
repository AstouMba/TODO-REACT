
import React, { useEffect, useState } from "react";
import { Plus, Check, Trash2, Filter, Clock, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Search, X, Mic } from "lucide-react";
import { useApp } from "../hooks/useApp";
import { usePaginator } from "./usePaginator";

const Tasks = () => {
    const {
        isLoading,
        setIsLoading,
        error,
        setError,
        showNewTaskModal,
        setShowNewTaskModal,
        selectedTask,
        setSelectedTask,
        activeFilter,
        setActiveFilter,
        API_BASE_URL,
        getAuthHeaders,
    } = useApp();

    const [searchTerm, setSearchTerm] = useState("");
    const [audioDurations, setAudioDurations] = useState({});

    // Utiliser le hook usePaginator
    const {
        page: currentPage,
        setPage: setCurrentPage,
        limit: itemsPerPage,
        setLimit: setItemsPerPage,
        items: paginatedTasks,
        totalPages,
        total,
        refresh,
        search: paginatorSearch,
        setSearch: setPaginatorSearch,
    } = usePaginator(1, 4);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (searchTerm !== paginatorSearch) {
                setPaginatorSearch(searchTerm);
                setCurrentPage(1);
            }
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [searchTerm, paginatorSearch, setPaginatorSearch, setCurrentPage]);

    const toggleTask = async (id, isCompleted) => {
        try {
            const endpoint = isCompleted ? "markUndone" : "markDone";
            const res = await fetch(`${API_BASE_URL}/api/tasks/${id}/${endpoint}`, {
                method: "PATCH",
                headers: getAuthHeaders(),
            });
            if (!res.ok) throw new Error();
            refresh();
        } catch {
            setError("Impossible de mettre à jour");
        }
    };

const deleteTask = async (id) => {
  try {
    const res = await fetch(`${API_BASE_URL}/api/tasks/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      console.error("Erreur suppression tâche:", errData.message || res.statusText);
      return; 
    }

    refresh();

  } catch (err) {
    console.error("Erreur lors de la suppression de la tâche:", err);
  }
};

    const safeTasks = Array.isArray(paginatedTasks) ? paginatedTasks : [];

    const filteredTasks = safeTasks.filter((task) => {
        if (activeFilter === "completed") return task.isCompleted || task.completed;
        if (activeFilter === "pending") return !(task.isCompleted || task.completed);
        return true;
    });

    const displayedTasks = filteredTasks;

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    const goToPreviousPage = () => {
        if (currentPage > 1) {
            const newPage = currentPage - 1;
            setCurrentPage(newPage);
        }
    };

    const goToNextPage = () => {
        if (currentPage < totalPages) {
            const newPage = currentPage + 1;
            setCurrentPage(newPage);
        }
    };

    const goToFirstPage = () => {
        setCurrentPage(1);
    };

    const goToLastPage = () => {
        setCurrentPage(totalPages);
    };

    const clearSearch = () => {
        setSearchTerm("");
        setPaginatorSearch("");
        setCurrentPage(1);
    };

    useEffect(() => {
        setCurrentPage(1);
    }, [activeFilter]);

    return (
        <div className="bg-gray-50 min-h-screen">
            
            <div className="max-w-4xl mx-auto px-6 py-6">
                {/* Barre de recherche */}
                <div className="mb-6 bg-white rounded-lg shadow-sm border p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Rechercher une tâche..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                        />
                        {searchTerm && (
                            <button
                                onClick={clearSearch}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                                <X size={20} />
                            </button>
                        )}
                    </div>
                    {paginatorSearch && (
                        <div className="mt-2 text-sm text-gray-600">
                        Recherche: "{paginatorSearch}" - {total} résultat(s)
                        </div>
                    )}
                </div>

                {/* Filter & Add */}
                <div className="flex flex-wrap gap-3 mb-6">
                    <button
                        onClick={() => setShowNewTaskModal(true)}
                        className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg flex items-center gap-2"
                    >
                        <Plus size={18} /> Nouvelle tâche
                    </button>
                    {["all", "pending", "completed"].map((filter) => (
                        <button
                            key={filter}
                            onClick={() => setActiveFilter(filter)}
                            className={`px-4 py-2 rounded-lg flex items-center gap-2 ${activeFilter === filter
                                    ? "bg-pink-500 text-white"
                                    : "bg-white text-gray-700 hover:bg-pink-50"
                                }`}
                        >
                            {filter === "all" && <Filter size={16} />}
                            {filter === "pending" && <Clock size={16} />}
                            {filter === "completed" && <Check size={16} />}
                            {filter === "all" ? "Toutes" : filter === "pending" ? "En cours" : "Terminées"}
                        </button>
                    ))}
                </div>

                {/* Indicateur de chargement */}
                {isLoading && (
                    <div className="text-center py-8">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500"></div>
                        <p className="mt-2 text-gray-600">Chargement...</p>
                    </div>
                )}

                {/* Message d'erreur */}
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                        {error}
                    </div>
                )}

                {/* Task list */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {displayedTasks.map((task) => (
                        <div
                            key={task.id}
                            className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl hover:scale-[1.02] transition-all duration-300 group"
                        >
                            {/* Header de la carte */}
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-start gap-3 flex-1">
                                    <button
                                        onClick={() =>
                                            toggleTask(task.id, task.isCompleted || task.completed)
                                        }
                                        className={`w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-200 ${
                                            task.isCompleted || task.completed
                                                ? "bg-gradient-to-r from-pink-500 to-rose-500 border-pink-500 text-white shadow-md"
                                                : "border-gray-300 hover:border-pink-400 hover:shadow-sm"
                                        }`}
                                    >
                                        {(task.isCompleted || task.completed) && <Check size={16} />}
                                    </button>

                                    <div className="flex-1 min-w-0">
                                        <h3
                                            className={`font-semibold text-lg leading-tight mb-2 transition-all duration-200 ${
                                                task.isCompleted || task.completed
                                                    ? "text-pink-500 line-through"
                                                    : "text-gray-800 group-hover:text-gray-900"
                                            }`}
                                        >
                                            {task.title}
                                        </h3>
                                    </div>
                                </div>
                            </div>

                            {/* Image de la tâche */}
                            {task.image && (
                                <div className="mb-4">
                                    <img
                                        src={task.image}
                                        alt={task.title}
                                        className="w-full h-48 object-cover rounded-lg border-2 border-gray-100 shadow-sm"
                                    />
                                </div>
                            )}

                            {/* Description */}
                            {task.description && (
                                <div className="mb-4">
                                    <p
                                        className={`text-sm leading-relaxed ${
                                            task.isCompleted || task.completed
                                                ? "text-pink-400"
                                                : "text-gray-600"
                                        }`}
                                    >
                                        {task.description}
                                    </p>
                                </div>
                            )}

                            {/* Audio player */}
                            {task.audio && (
                                <div className="mb-4">
                                    {/* Élément audio caché pour éviter les contrôles natifs */}
                                    <audio
                                        src={task.audio}
                                        style={{ display: 'none' }}
                                        preload="metadata"
                                        onLoadedMetadata={(e) => {
                                            const duration = Math.floor(e.target.duration);
                                            setAudioDurations(prev => ({ ...prev, [task.id]: duration }));
                                        }}
                                    />

                                    <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-full p-1 shadow-lg">
                                        <div className="bg-white rounded-full px-4 py-3 flex items-center gap-3">
                                            {/* Bouton Play/Pause */}
                                            <button className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white shadow-sm hover:bg-green-600 transition-colors">
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                                    <path d="M8 5v14l11-7z"/>
                                                </svg>
                                            </button>

                                            {/* Waveform */}
                                            <div className="flex items-center gap-1 flex-1">
                                                {[...Array(20)].map((_, i) => (
                                                    <div
                                                        key={i}
                                                        className="bg-green-400 rounded-full"
                                                        style={{
                                                            width: '2px',
                                                            height: `${Math.random() * 20 + 8}px`,
                                                            opacity: Math.random() * 0.5 + 0.5
                                                        }}
                                                    />
                                                ))}
                                            </div>

                                            {/* Timer - Affichage sécurisé */}
                                            <div className="text-green-600 font-mono text-sm font-medium">
                                                {audioDurations[task.id] ? `${Math.floor(audioDurations[task.id] / 60)}:${(audioDurations[task.id] % 60).toString().padStart(2, '0')}` : "0:30"}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="flex gap-2 pt-4 border-t border-gray-100">
                                <button
                                    onClick={() => setSelectedTask(task)}
                                    className="flex-1 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200 font-medium hover:shadow-sm"
                                >
                                    Détails
                                </button>
                                <button
                                    onClick={() => {
                                        setSelectedTask(task);
                                        setShowNewTaskModal(true);
                                    }}
                                    className="flex-1 px-3 py-2 text-sm text-green-600 hover:bg-green-50 rounded-lg transition-all duration-200 font-medium hover:shadow-sm"
                                >
                                    Modifier
                                </button>
                                <button
                                    onClick={() => deleteTask(task.id)}
                                    className="px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 hover:shadow-sm"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))}

                    {!isLoading && displayedTasks.length === 0 && (
                        <div className="text-center py-12">
                            {paginatorSearch ? (
                                <div>
                                    <p className="text-gray-500 mb-2">Aucune tâche trouvée pour "{paginatorSearch}"</p>
                                    <button
                                        onClick={clearSearch}
                                        className="text-pink-600 hover:underline"
                                    >
                                        Effacer la recherche
                                    </button>
                                </div>
                            ) : (
                                <p className="text-gray-500">Aucune tâche trouvée</p>
                            )}
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {!isLoading && totalPages > 1 && (
                    <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-lg border">
                        <div className="text-sm text-gray-600">
                        Affichage de {((currentPage - 1) * itemsPerPage) + 1}-{Math.min(currentPage * itemsPerPage, total)} sur {total} tâches
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={goToFirstPage}
                                disabled={currentPage === 1}
                                className={`p-2 rounded-lg border ${
                                    currentPage === 1
                                        ? "text-gray-300 cursor-not-allowed"
                                        : "text-gray-600 hover:bg-gray-100"
                                }`}
                                title="Première page"
                            >
                                <ChevronsLeft size={16} />
                            </button>

                            <button
                                onClick={goToPreviousPage}
                                disabled={currentPage === 1}
                                className={`p-2 rounded-lg border ${
                                    currentPage === 1
                                        ? "text-gray-300 cursor-not-allowed"
                                        : "text-gray-600 hover:bg-gray-100"
                                }`}
                                title="Page précédente"
                            >
                                <ChevronLeft size={16} />
                            </button>

                            <div className="flex items-center gap-1">
                                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                    let pageNum;
                                    if (totalPages <= 5) {
                                        pageNum = i + 1;
                                    } else if (currentPage <= 3) {
                                        pageNum = i + 1;
                                    } else if (currentPage >= totalPages - 2) {
                                        pageNum = totalPages - 4 + i;
                                    } else {
                                        pageNum = currentPage - 2 + i;
                                    }

                                    return (
                                        <button
                                            key={pageNum}
                                            onClick={() => handlePageChange(pageNum)}
                                            className={`px-3 py-2 rounded-lg border ${
                                                currentPage === pageNum
                                                    ? "bg-pink-500 text-white border-pink-500"
                                                    : "text-gray-600 hover:bg-gray-100"
                                            }`}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                })}
                            </div>

                            <button
                                onClick={goToNextPage}
                                disabled={currentPage === totalPages}
                                className={`p-2 rounded-lg border ${
                                    currentPage === totalPages
                                        ? "text-gray-300 cursor-not-allowed"
                                        : "text-gray-600 hover:bg-gray-100"
                                }`}
                                title="Page suivante"
                            >
                                <ChevronRight size={16} />
                            </button>

                            <button
                                onClick={goToLastPage}
                                disabled={currentPage === totalPages}
                                className={`p-2 rounded-lg border ${
                                    currentPage === totalPages
                                        ? "text-gray-300 cursor-not-allowed"
                                        : "text-gray-600 hover:bg-gray-100"
                                }`}
                                title="Dernière page"
                            >
                                <ChevronsRight size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Tasks; 