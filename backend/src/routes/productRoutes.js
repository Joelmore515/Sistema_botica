const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { verificarToken } = require('../middlewares/auth');

// Lectura (Puede ser pública para consulta rápida en mostrador)
router.get('/', productController.listar);
router.get('/buscar', productController.buscar);
router.get('/alertas', verificarToken, productController.obtenerAlertas);

// Escritura (Protegidas)
router.post('/', verificarToken, productController.crear);
router.put('/:id', verificarToken, productController.actualizar);
router.delete('/:id', verificarToken, productController.eliminar);

module.exports = router;