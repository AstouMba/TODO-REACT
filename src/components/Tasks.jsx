import React, { useEffect, useState } from "react";
import { Plus, Check, Trash2, Filter, Clock, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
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

    // États de pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10); // Nombre d'éléments par page
    const [totalTasks, setTotalTasks] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const fetchTasks = async (page = currentPage) => {
        try {
            setIsLoading(true);

            // Construction de l'URL avec les paramètres de pagination
            const params = new URLSearchParams({
                page: page.toString(),
                limit: itemsPerPage.toString(),
                sortBy: 'description',
                order: 'asc'
            });

            const res = await fetch(`${API_BASE_URL}/tasks?${params}`, {
                headers: getAuthHeaders(),
            });
            if (!res.ok) throw new Error("Erreur lors du chargement");
            const json = await res.json();

            const tasksArray = json?.data?.OMtasks || [];
            const paginationInfo = json?.data || {};

            const mappedTasks = tasksArray.map((t) => ({
                id: t.id,
                title: t.titre,
                description: t.description,
                isCompleted: t.etat === "Termine",
            }));

            setTasks(mappedTasks);
            setTotalTasks(paginationInfo.OMtotal || 0);
            setTotalPages(paginationInfo.OMtotalPage || 0);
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

    const toggleTask = async (id, isCompleted) => {
        try {
            const endpoint = isCompleted ? "markUndone" : "markDone";
            const res = await fetch(`${API_BASE_URL}/tasks/${id}/${endpoint}`, {
                method: "PATCH",
                headers: getAuthHeaders(),
            });
            if (!res.ok) throw new Error();
            fetchTasks(currentPage); // Garder la même page après modification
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
            fetchTasks(currentPage); // Garder la même page après suppression
        } catch {
            setError("Impossible de supprimer");
        }
    };

    // Fonctions de pagination
    const safeTasks = Array.isArray(tasks) ? tasks : [];

    const filteredTasks = safeTasks.filter((task) => {
        if (activeFilter === "completed") return task.isCompleted || task.completed;
        if (activeFilter === "pending") return !(task.isCompleted || task.completed);
        return true;
    });

    // Les données paginées viennent maintenant du backend
    const paginatedTasks = safeTasks;

    // Fonctions de navigation
    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
            fetchTasks(page);
        }
    };

    const goToPreviousPage = () => {
        if (currentPage > 1) {
            const newPage = currentPage - 1;
            setCurrentPage(newPage);
            fetchTasks(newPage);
        }
    };

    const goToNextPage = () => {
        if (currentPage < totalPages) {
            const newPage = currentPage + 1;
            setCurrentPage(newPage);
            fetchTasks(newPage);
        }
    };

    const goToFirstPage = () => {
        setCurrentPage(1);
        fetchTasks(1);
    };

    const goToLastPage = () => {
        setCurrentPage(totalPages);
        fetchTasks(totalPages);
    };

    // Reset page quand le filtre change
    useEffect(() => {
        setCurrentPage(1);
    }, [activeFilter]);

    useEffect(() => {
        fetchTasks(1); // Commencer à la page 1
    }, []);

    return (
        <div className="bg-gray-50 min-h-screen">
            <div className="max-w-4xl mx-auto px-6 py-6">
                {/* Filter & Add */}
                <div className="flex gap-3 mb-6">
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
                            {filter.charAt(0).toUpperCase() + filter.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Task list */}
                <div className="space-y-4">
                    {paginatedTasks.map((task) => (
                        <div
                            key={task.id}
                            className="bg-white rounded-lg shadow-sm border p-4 flex justify-between"
                        >
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={() =>
                                        toggleTask(task.id, task.isCompleted || task.completed)
                                    }
                                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${task.isCompleted || task.completed
                                            ? "bg-pink-500 border-pink-500 text-white"
                                            : "border-gray-300 hover:border-pink-400"
                                        }`}
                                >
                                    {(task.isCompleted || task.completed) && <Check size={14} />}
                                </button>
                                <div>
                                    <h3
                                        className={`${task.isCompleted || task.completed
                                                ? "text-pink-500 line-through"
                                                : "text-gray-800"
                                            }`}
                                    >
                                        {task.title}
                                    </h3>
                                    {task.description && (
                                        <p
                                            className={`${task.isCompleted || task.completed
                                                    ? "text-pink-400"
                                                    : "text-gray-600"
                                                } text-sm`}
                                        >
                                            {task.description}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="flex gap-2">
                                {/* Bouton Détails */}
                                <button
                                    onClick={() => setSelectedTask(task)}
                                    className="text-gray-400 hover:text-green-500"
                                >
                                    Détails
                                </button>

                                {/* Bouton Modifier */}
                                <button
                                    onClick={() => {
                                        setSelectedTask(task);   // on envoie la tâche au modal
                                        setShowNewTaskModal(true); // ouvre modal en mode édition
                                    }}
                                    className="text-gray-400 hover:text-blue-500"
                                >
                                    Modifier
                                </button>

                                {/* Bouton Supprimer */}
                                <button
                                    onClick={() => deleteTask(task.id)}
                                    className="text-gray-400 hover:text-red-500"
                                >
                                    Supprimer
                                </button>
                            </div>


                        </div>
                    ))}
                    {paginatedTasks.length === 0 && (
                        <p className="text-gray-500 text-center mt-6">
                            {filteredTasks.length === 0 ? "Aucune tâche trouvée" : "Aucune tâche sur cette page"}
                        </p>
                    )}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                        {/* Info sur les résultats */}
                        <div className="text-sm text-gray-600">
                            Affichage de {((currentPage - 1) * itemsPerPage) + 1}-{Math.min(currentPage * itemsPerPage, totalTasks)} sur {totalTasks} tâches
                        </div>

                        {/* Contrôles de pagination */}
                        <div className="flex items-center gap-2">
                            {/* Bouton première page */}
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

                            {/* Bouton page précédente */}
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

                            {/* Numéros de page */}
                            <div className="flex items-center gap-1">
                                {/* Afficher les pages avec logique intelligente */}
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

                            {/* Bouton page suivante */}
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

                            {/* Bouton dernière page */}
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
