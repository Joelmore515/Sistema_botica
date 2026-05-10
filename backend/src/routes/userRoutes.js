const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verificarToken, verificarRol } = require('../middlewares/auth');

// Publicas
router.post('/login', userController.login);
router.post('/registro', userController.registro);

// Protegidas (Solo administradores)
router.get('/', verificarToken, verificarRol(['admin']), userController.obtenerUsuarios);
router.put('/:id', verificarToken, verificarRol(['admin']), userController.actualizarUsuario);
router.delete('/:id', verificarToken, verificarRol(['admin']), userController.eliminarUsuario);

module.exports = router;