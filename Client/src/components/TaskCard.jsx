/**
 * TaskCard.jsx — Composant de présentation d'une tâche.
 * Affiche le titre, description, badge de statut (style),
 * un sélecteur pour changer le statut, un bouton suppression,
 * et un lien vers la page de détail.
 */

import { Link } from 'react-router-dom';

// Renvoie les classes CSS pour un statut (fonction pure)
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

/**
 * @param {Object} props
 * @param {Object} props.task - { id, titre, description, statut }
 * @param {Function} props.onUpdateStatus - (taskId, newStatus) => void
 * @param {Function} props.onDelete - (taskId) => void
 */
function TaskCard({ task, onUpdateStatus, onDelete }) {
  const { id, titre, description, statut } = task;
  const { badge, dot } = getStatutStyle(statut);

  const handleStatusChange = (e) => {
    onUpdateStatus(id, e.target.value);
  };

  const handleDelete = () => {
    onDelete(id);
  };

  return (
    <article className="task-card">
      {/* En-tête : titre + badge statut (style) */}
      <div className="task-card-header">
        <span className="task-title">{titre}</span>
        <span className={`task-badge ${badge}`}>
          <span className={`badge-dot ${dot}`} aria-hidden="true"></span>
          {statut}
        </span>
      </div>

      {/* Description */}
      <p className="task-desc">{description}</p>

      {/* Pied : sélecteur de statut, suppression, lien détail */}
      <footer className="task-footer">
        <select
          value={statut}
          onChange={handleStatusChange}
          className="task-status-select"
          aria-label="Modifier le statut"
        >
          <option value="A faire">À faire</option>
          <option value="En cours">En cours</option>
          <option value="Termine">Terminé</option>
        </select>

        <button
          onClick={handleDelete}
          className="task-delete-btn"
          aria-label="Supprimer la tâche"
        >
          🗑️ Supprimer
        </button>

        <Link to={`/task/${id}`} className="task-detail-link">
          Voir le détail →
        </Link>
      </footer>
    </article>
  );
}

export default TaskCard;