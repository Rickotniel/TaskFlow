/**
 * Dashboard.jsx — Version avec API backend (Express + MongoDB)
 * Plus de localStorage : les données sont persistées sur le serveur.
 */

import { useState, useEffect } from 'react';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';

const API_URL = 'http://localhost:5000/api/tasks';

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);

  // Chargement initial des tâches depuis le backend
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error('Erreur lors du chargement des tâches');
      const data = await res.json();
      // Transformer le format backend (_id, title, status) → frontend (id, titre, statut)
      const formattedTasks = data.map(task => ({
        id: task._id,
        titre: task.title,
        description: task.description,
        statut: task.status
      }));
      setTasks(formattedTasks);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Ajout d'une tâche (POST)
  const handleAddTask = async (nouvelleTache) => {
    try {
      const payload = {
        title: nouvelleTache.titre,
        description: nouvelleTache.description,
        status: nouvelleTache.statut
      };
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Erreur création');
      }
      const savedTask = await res.json();
      // Transformer la réponse backend en format frontend
      const newTaskFront = {
        id: savedTask._id,
        titre: savedTask.title,
        description: savedTask.description,
        statut: savedTask.status
      };
      setTasks(prev => [newTaskFront, ...prev]);
      setShowForm(false);
    } catch (err) {
      alert(`Erreur : ${err.message}`);
    }
  };

  // Mise à jour du statut (PUT)
  const handleUpdateStatus = async (taskId, newStatus) => {
    try {
      const res = await fetch(`${API_URL}/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (!res.ok) throw new Error('Erreur mise à jour');
      const updatedTask = await res.json();
      setTasks(prev =>
        prev.map(task =>
          task.id === updatedTask._id
            ? { ...task, statut: updatedTask.status }
            : task
        )
      );
    } catch (err) {
      alert(err.message);
    }
  };

  // Suppression d'une tâche (DELETE)
  const handleDeleteTask = async (taskId) => {
    if (!confirm('Supprimer cette tâche définitivement ?')) return;
    try {
      const res = await fetch(`${API_URL}/${taskId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Erreur suppression');
      setTasks(prev => prev.filter(task => task.id !== taskId));
    } catch (err) {
      alert(err.message);
    }
  };

  // Statistiques par statut
  const stats = {
    todo: tasks.filter(t => t.statut === 'A faire').length,
    doing: tasks.filter(t => t.statut === 'En cours').length,
    done: tasks.filter(t => t.statut === 'Termine').length,
  };

  // Gestion des états de chargement / erreur
  if (loading) {
    return (
      <main className="page">
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          ⏳ Chargement des tâches...
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="page">
        <div className="empty-state">
          <p>❌ Erreur : {error}</p>
          <button className="btn-primary" onClick={fetchTasks}>
            Réessayer
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      {/* En-tête */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Tableau de bord</h1>
          <p className="page-subtitle">
            {tasks.length} tâche{tasks.length !== 1 ? 's' : ''} au total
          </p>
        </div>
        <button
          className="btn-primary"
          onClick={() => setShowForm(true)}
          aria-haspopup="dialog"
        >
          ＋ Nouvelle tâche
        </button>
      </div>

      {/* Statistiques */}
      <div className="stats-grid" role="region" aria-label="Statistiques des tâches">
        <div className="stat-card stat-todo">
          <span className="stat-number">{stats.todo}</span>
          <span className="stat-label">À faire</span>
        </div>
        <div className="stat-card stat-doing">
          <span className="stat-number">{stats.doing}</span>
          <span className="stat-label">En cours</span>
        </div>
        <div className="stat-card stat-done">
          <span className="stat-number">{stats.done}</span>
          <span className="stat-label">Terminées</span>
        </div>
      </div>

      {/* Liste des tâches */}
      <section className="tasks-list" aria-label="Liste des tâches">
        {tasks.length === 0 ? (
          <div className="empty-state">
            <p>Aucune tâche pour le moment. Commencez par en créer une !</p>
            <button className="btn-primary" onClick={() => setShowForm(true)}>
              ＋ Créer la première tâche
            </button>
          </div>
        ) : (
          tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onUpdateStatus={handleUpdateStatus}
              onDelete={handleDeleteTask}
            />
          ))
        )}
      </section>

      {/* Formulaire modal */}
      {showForm && (
        <TaskForm
          onAddTask={handleAddTask}
          onCancel={() => setShowForm(false)}
        />
      )}
    </main>
  );
}

export default Dashboard;