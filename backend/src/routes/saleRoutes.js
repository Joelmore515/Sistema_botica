const express = require('express');
const router = express.Router();
const saleController = require('../controllers/saleController');
const { verificarToken } = require('../middlewares/auth');

// Todas las rutas de ventas requieren token
router.use(verificarToken);

router.post('/', saleController.crearVenta);
router.get('/historial', saleController.obtenerHistorial);

module.exports = router;