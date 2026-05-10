const express = require('express');
const router = express.Router();

// 1. Importar los archivos de rutas (no los controladores directamente)
const userRoutes = require('./userRoutes');
const productRoutes = require('./productRoutes');
const saleRoutes = require('./saleRoutes');

// 2. Definir los prefijos para cada módulo
// Esto hace que las rutas sean: /api/usuarios/login, /api/productos/buscar, etc.
router.use('/usuarios', userRoutes);
router.use('/productos', productRoutes);
router.use('/ventas', saleRoutes);

module.exports = router;