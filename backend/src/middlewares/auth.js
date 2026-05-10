const jwt = require('jsonwebtoken');
const { Usuario } = require('../models');
require('dotenv').config();

const verificarToken = async (req, res, next) => {
    // 1. Obtener el token del header 'Authorization'
    // El estándar es: "Bearer <token>"
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(403).json({ msg: "Acceso denegado: No se proporcionó un token" });
    }

    try {
        // 2. Verificar si el token es válido y no ha expirado
        const cifrado = jwt.verify(token, process.env.JWT_SECRET);
        
        // 3. Obtener usuario completo
        const usuario = await Usuario.findByPk(cifrado.id);
        if (!usuario || !usuario.activo) {
            return res.status(401).json({ msg: "Usuario inactivo o no encontrado" });
        }
        
        // 4. Inyectar los datos del usuario en la petición (req)
        req.usuario = usuario;
        req.usuarioId = usuario.id;
        
        next(); // ¡Pase usted!
    } catch (error) {
        return res.status(401).json({ msg: "Token inválido o expirado" });
    }
};

const verificarRol = (rolesPermitidos) => {
    return (req, res, next) => {
        if (!req.usuario) {
            return res.status(401).json({ msg: "Usuario no autenticado" });
        }
        if (!rolesPermitidos.includes(req.usuario.rol)) {
            return res.status(403).json({ msg: "Acceso denegado: Rol insuficiente" });
        }
        next();
    };
};

module.exports = { verificarToken, verificarRol };