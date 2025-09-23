import React, { useEffect, useState } from "react";
import { Plus, Check, Trash2, Filter, Clock, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Search, X } from "lucide-react";
import { useApp } from "../hooks/useApp";

const Tasks = () => {
    const {
        tasks,
        setTasks,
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

    // États de pagination et recherche
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);
    const [totalTasks, setTotalTasks] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [searchTerm, setSearchTerm] = useState("");
    const [searchQuery, setSearchQuery] = useState(""); // Pour débounce

    const fetchTasks = async (page = currentPage, search = searchQuery) => {
        try {
            setIsLoading(true);

            const params = new URLSearchParams({
                page: page.toString(),
                limit: itemsPerPage.toString(),
                sortBy: 'description',
                order: 'asc',
                ...(search && { search: search.trim() }) // Paramètre de recherche
            });

            const res = await fetch(`${API_BASE_URL}/tasks?${params}`, {
                headers: getAuthHeaders(),
            });
            
            if (!res.ok) throw new Error("Erreur lors du chargement");
            const json = await res.json();

            // Adaptation selon votre structure de réponse backend
            const tasksArray = json?.data?.OMtasks || json?.data || json?.tasks || [];
            const paginationInfo = json?.data || json;

            const mappedTasks = tasksArray.map((t) => ({
                id: t.id,
                title: t.titre,
                description: t.description,
                isCompleted: t.etat === "Termine",
                image: t.image || null,
            }));

            setTasks(mappedTasks);
            
            // Utilisation de votre pagination backend
            setTotalTasks(paginationInfo.OMtotal || paginationInfo.total || tasksArray.length);
            setTotalPages(paginationInfo.OMtotalPage || paginationInfo.totalPages || Math.ceil((paginationInfo.OMtotal || tasksArray.length) / itemsPerPage));
            setError("");
        } catch (err) {
            console.error("Erreur fetch tasks:", err);
            setTasks([]);
            setTotalTasks(0);
            setTotalPages(0);
            setError("Impossible de charger les tâches");
        } finally {
            setIsLoading(false);
        }
    };

    // Debounce pour la recherche
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (searchTerm !== searchQuery) {
                setSearchQuery(searchTerm);
                setCurrentPage(1); // Reset à la page 1 lors d'une nouvelle recherche
            }
        }, 500); // 500ms de délai

        return () => clearTimeout(timeoutId);
    }, [searchTerm, searchQuery]);

    // Fetch quand searchQuery change
    useEffect(() => {
        fetchTasks(1, searchQuery);
    }, [searchQuery]);

    const toggleTask = async (id, isCompleted) => {
        try {
            const endpoint = isCompleted ? "markUndone" : "markDone";
            const res = await fetch(`${API_BASE_URL}/tasks/${id}/${endpoint}`, {
                method: "PATCH",
                headers: getAuthHeaders(),
            });
            if (!res.ok) throw new Error();
            fetchTasks(currentPage, searchQuery);
        } catch {
            setError("Impossible de mettre à jour");
        }
    };

    const deleteTask = async (id) => {
        if (!confirm("Supprimer cette tâche ?")) return;
        try {
            const res = await fetch(`${API_BASE_URL}/tasks/${id}`, {
                method: "DELETE",
                headers: getAuthHeaders(),
            });
            if (!res.ok) throw new Error();
            fetchTasks(currentPage, searchQuery);
        } catch {
            setError("Impossible de supprimer");
        }
    };

    const safeTasks = Array.isArray(tasks) ? tasks : [];

    // Filtrage côté client (en plus du filtrage serveur)
    const filteredTasks = safeTasks.filter((task) => {
        if (activeFilter === "completed") return task.isCompleted || task.completed;
        if (activeFilter === "pending") return !(task.isCompleted || task.completed);
        return true;
    });

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
            fetchTasks(page, searchQuery);
        }
    };

    const goToPreviousPage = () => {
        if (currentPage > 1) {
            const newPage = currentPage - 1;
            setCurrentPage(newPage);
            fetchTasks(newPage, searchQuery);
        }
    };

    const goToNextPage = () => {
        if (currentPage < totalPages) {
            const newPage = currentPage + 1;
            setCurrentPage(newPage);
            fetchTasks(newPage, searchQuery);
        }
    };

    const goToFirstPage = () => {
        setCurrentPage(1);
        fetchTasks(1, searchQuery);
    };

    const goToLastPage = () => {
        setCurrentPage(totalPages);
        fetchTasks(totalPages, searchQuery);
    };

    const clearSearch = () => {
        setSearchTerm("");
        setSearchQuery("");
        setCurrentPage(1);
    };

    // Reset page quand le filtre change
    useEffect(() => {
        setCurrentPage(1);
        fetchTasks(1, searchQuery);
    }, [activeFilter]);

    useEffect(() => {
        fetchTasks(1, "");
    }, []);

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
                    {searchQuery && (
                        <div className="mt-2 text-sm text-gray-600">
                            Recherche: "{searchQuery}" - {totalTasks} résultat(s)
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
                <div className="space-y-4">
                    {filteredTasks.map((task) => (
                        <div
                            key={task.id}
                            className="bg-white rounded-lg shadow-sm border p-4 hover:shadow-md transition-shadow"
                        >
                            <div className="flex justify-between items-start">
                                <div className="flex items-start gap-4 flex-1">
                                    <button
                                        onClick={() =>
                                            toggleTask(task.id, task.isCompleted || task.completed)
                                        }
                                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mt-1 flex-shrink-0 ${task.isCompleted || task.completed
                                                ? "bg-pink-500 border-pink-500 text-white"
                                                : "border-gray-300 hover:border-pink-400"
                                            }`}
                                    >
                                        {(task.isCompleted || task.completed) && <Check size={14} />}
                                    </button>
                                    
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start gap-3">
                                            {/* Image de la tâche */}
                                            {task.image && (
                                                <img 
                                                    src={task.image} 
                                                    alt={task.title}
                                                    className="w-16 h-16 object-cover rounded-lg border flex-shrink-0"
                                                />
                                            )}
                                            <div className="flex-1">
                                                <h3
                                                    className={`font-medium ${task.isCompleted || task.completed
                                                            ? "text-pink-500 line-through"
                                                            : "text-gray-800"
                                                        }`}
                                                >
                                                    {task.title}
                                                </h3>
                                                {task.description && (
                                                    <p
                                                        className={`mt-1 ${task.isCompleted || task.completed
                                                                ? "text-pink-400"
                                                                : "text-gray-600"
                                                            } text-sm`}
                                                    >
                                                        {task.description}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-2 ml-4">
                                    <button
                                        onClick={() => setSelectedTask(task)}
                                        className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                                    >
                                        Détails
                                    </button>
                                    <button
                                        onClick={() => {
                                            setSelectedTask(task);
                                            setShowNewTaskModal(true);
                                        }}
                                        className="px-3 py-1 text-sm text-green-600 hover:bg-green-50 rounded-md transition-colors"
                                    >
                                        Modifier
                                    </button>
                                    <button
                                        onClick={() => deleteTask(task.id)}
                                        className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                    
                    {!isLoading && filteredTasks.length === 0 && (
                        <div className="text-center py-12">
                            {searchQuery ? (
                                <div>
                                    <p className="text-gray-500 mb-2">Aucune tâche trouvée pour "{searchQuery}"</p>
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
                            Affichage de {((currentPage - 1) * itemsPerPage) + 1}-{Math.min(currentPage * itemsPerPage, totalTasks)} sur {totalTasks} tâches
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