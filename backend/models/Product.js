const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'El nombre del producto es requerido'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'La descripción del producto es requerida']
  },
  price: {
    type: Number,
    required: [true, 'El precio del producto es requerido'],
    min: [0, 'El precio no puede ser negativo']
  },
  category: {
    type: String,
    required: [true, 'La categoría del producto es requerida'],
    enum: {
      values: ['protectores', 'baterias', 'componentes'],
      message: '{VALUE} no es una categoría válida'
    }
  },
  image: {
    type: String,
    required: false,
    validate: {
      validator: function(v) {
        if (!v) return true; // Permitir valores vacíos
        return /^https?:\/\/.+\.(jpg|jpeg|png|webp|avif|gif)$/.test(v);
      },
      message: 'Por favor ingrese una URL de imagen válida'
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Product', ProductSchema);