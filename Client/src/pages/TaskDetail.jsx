/**
 * TaskDetail.jsx — Fiche détaillée d'une tâche (/task/:id).
 * Utilise l'API backend (plus de localStorage).
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:5000/api/tasks';

function TaskDetail() {
  const { id } = useParams();        // id extrait de l'URL
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);

  // Chargement de la tâche depuis l'API
  useEffect(() => {
    const fetchTask = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_URL}/${id}`);
        if (!res.ok) {
          if (res.status === 404) throw new Error('Tâche introuvable');
          throw new Error('Erreur serveur');
        }
        const data = await res.json();
        // Transformation du backend ( _id, title, status ) → frontend (id, titre, statut)
        setTask({
          id: data._id,
          titre: data.title,
          description: data.description,
          statut: data.status,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [id]);

  // Mise à jour du statut
  const handleStatusChange = async (newStatus) => {
    if (!task) return;
    setUpdating(true);
    try {
      const res = await fetch(`${API_URL}/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error('Échec de la mise à jour');
      const updated = await res.json();
      setTask(prev => ({
        ...prev,
        statut: updated.status,
        updatedAt: updated.updatedAt,
      }));
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdating(false);
    }
  };

  // Suppression de la tâche
  const handleDelete = async () => {
    if (!window.confirm('Supprimer définitivement cette tâche ?')) return;
    try {
      const res = await fetch(`${API_URL}/${task.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Suppression échouée');
      // Redirection vers le dashboard
      navigate('/', { replace: true });
    } catch (err) {
      alert(err.message);
    }
  };

  // Rendu des états de chargement / erreur
  if (loading) {
    return (
      <main className="page">
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          ⏳ Chargement de la tâche...
        </div>
      </main>
    );
  }

  if (error || !task) {
    return (
      <main className="page">
        <div className="not-found">
          <div className="code" aria-hidden="true">404</div>
          <h2>Tâche introuvable</h2>
          <p>{error || "L'identifiant ne correspond à aucune tâche."}</p>
          <button className="btn-primary" onClick={() => navigate('/')}>
            ← Retour au Dashboard
          </button>
        </div>
      </main>
    );
  }

  // Rendu de la fiche détaillée
  return (
    <main className="page">
      {/* Bouton retour */}
      <button className="btn-back" onClick={() => navigate('/')}>
        ← Retour au Dashboard
      </button>

      <article className="detail-card">
        <div className="detail-head">
          <div className="detail-meta">
            <span className="detail-id">#{task.id}</span>
            <span className={`task-badge ${getStatutStyle(task.statut).badge}`}>
              <span className={`badge-dot ${getStatutStyle(task.statut).dot}`} aria-hidden="true"></span>
              {task.statut}
            </span>
          </div>
          <h1 className="detail-title">{task.titre}</h1>
        </div>

        <div className="detail-body">
          <h2>Description</h2>
          <p className="detail-desc">
            {task.description || 'Aucune description fournie pour cette tâche.'}
          </p>

          <h2>Informations</h2>
          <div className="detail-info">
            <div className="info-item">
              <span className="info-label">Identifiant unique</span>
              <span className="info-val" style={{ fontFamily: 'monospace' }}>
                {task.id}
              </span>
            </div>

            <div className="info-item">
              <label className="info-label" htmlFor="statut-select">
                Statut actuel
              </label>
              <div className="info-val info-edit">
                <select
                  id="statut-select"
                  className="info-select"
                  value={task.statut}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  disabled={updating}
                  aria-label="Modifier le statut de la tâche"
                >
                  <option value="A faire">À faire</option>
                  <option value="En cours">En cours</option>
                  <option value="Termine">Terminé</option>
                </select>
                {updating && <span className="updating-spinner">⏳</span>}
              </div>
            </div>

            {task.createdAt && (
              <div className="info-item">
                <span className="info-label">Créée le</span>
                <span className="info-val">
                  {new Date(task.createdAt).toLocaleString()}
                </span>
              </div>
            )}

            {task.updatedAt && (
              <div className="info-item">
                <span className="info-label">Dernière modification</span>
                <span className="info-val">
                  {new Date(task.updatedAt).toLocaleString()}
                </span>
              </div>
            )}
          </div>

          <div className="detail-actions">
            <button
              className="btn-danger"
              onClick={handleDelete}
              style={{ marginTop: '1.5rem' }}
            >
              🗑️ Supprimer cette tâche
            </button>
          </div>
        </div>
      </article>
    </main>
  );
}

// Fonction utilitaire pour les styles (identique à TaskCard)
function getStatutStyle(statut) {
  switch (statut) {
    case 'En cours':
      return { badge: 'badge-doing', dot: 'dot-doing' };
    case 'Termine':
      return { badge: 'badge-done', dot: 'dot-done' };
    default:
      return { badge: 'badge-todo', dot: 'dot-todo' };
  }
}

export default TaskDetail;