const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');

// GET toutes les tâches
router.get('/', taskController.getAllTasks);

// GET une seule tâche par ID (à placer APRÈS la route '/')
router.get('/:id', taskController.getTaskById);

// POST créer une tâche
router.post('/', taskController.createTask);

// PUT mettre à jour le statut
router.put('/:id', taskController.updateTaskStatus);

// DELETE supprimer une tâche
router.delete('/:id', taskController.deleteTask);

module.exports = router;