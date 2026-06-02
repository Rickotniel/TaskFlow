const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Le titre est obligatoire'],
    maxlength: [100, 'Le titre ne peut pas dépasser 100 caractères']
  },
  description: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['A faire', 'En cours', 'Termine'],
    default: 'A faire'
  }
}, {
  timestamps: true  // ajoute createdAt et updatedAt
});

module.exports = mongoose.model('Task', taskSchema);