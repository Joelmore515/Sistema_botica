const bcrypt = require('bcryptjs');
const Usuario = require('../models/Usuario');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');

// Función para generar el Token de acceso
const generarToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '8h' // El empleado tendrá sesión por toda su jornada laboral
    });
};

const userController = {
    // 1. Registro de nuevos usuarios (Solo debería hacerlo un Admin)
    registro: async (req, res) => {
        try {
            const { nombre_completo, username, email, password, rol } = req.body;

            // Verificar si el username o email ya existe
            const existe = await Usuario.findOne({ 
                where: { 
                    [Op.or]: [{ username }, { email }]
                } 
            });
            if (existe) return res.status(400).json({ msg: "El nombre de usuario o email ya está en uso" });

            const nuevoUsuario = await Usuario.create({
                nombre_completo,
                username,
                email,
                password, // El hook en el modelo se encarga de cifrarla
                rol
            });

            res.status(201).json({
                msg: "Usuario creado con éxito",
                id: nuevoUsuario.id
            });
        } catch (error) {
            res.status(500).json({ msg: "Error al registrar usuario", error: error.message });
        }
    },

    // 2. Login de usuarios
    login: async (req, res) => {
        try {
            const { username, password } = req.body;

            // Buscar usuario por username o por email
            const usuario = await Usuario.findOne({ 
                where: { 
                    [Op.or]: [
                        { username: username },
                        { email: username }
                    ],
                    activo: true 
                } 
            });
            if (!usuario) return res.status(404).json({ msg: "Usuario no encontrado o inactivo" });

            // Verificar contraseña usando el método que definimos en el modelo
            const esValido = await usuario.validPassword(password);
            if (!esValido) return res.status(401).json({ msg: "Contraseña incorrecta" });

            // Si todo está ok, enviamos el token y los datos básicos
            res.json({
                token: generarToken(usuario.id),
                user: {
                    id: usuario.id,
                    nombre: usuario.nombre_completo,
                    rol: usuario.rol
                }
            });
        } catch (error) {
            res.status(500).json({ msg: "Error en el servidor", error: error.message });
        }
    },

    // 3. Obtener lista de empleados (Para gestión interna)
    obtenerUsuarios: async (req, res) => {
        try {
            const usuarios = await Usuario.findAll({
                attributes: ['id', 'nombre_completo', 'username', 'email', 'rol', 'activo']
            });
            res.json(usuarios);
        } catch (error) {
            res.status(500).json({ msg: "Error al obtener usuarios" });
        }
    },

    // 4. Actualizar usuario
    actualizarUsuario: async (req, res) => {
        try {
            const { id } = req.params;
            const { nombre_completo, username, email, password, rol, activo } = req.body;

            const usuario = await Usuario.findByPk(id);
            if (!usuario) return res.status(404).json({ msg: "Usuario no encontrado" });

            // Si se envía password, se actualizará (el hook del modelo lo cifrará)
            const updates = { nombre_completo, username, email, rol, activo };
            if (password && password.trim() !== "") {
                updates.password = password;
            }

            await usuario.update(updates);
            res.json({ msg: "Usuario actualizado con éxito" });
        } catch (error) {
            res.status(500).json({ msg: "Error al actualizar usuario", error: error.message });
        }
    },

    // 5. Eliminar usuario (Desactivar o borrar)
    eliminarUsuario: async (req, res) => {
        try {
            const { id } = req.params;
            const usuario = await Usuario.findByPk(id);
            if (!usuario) return res.status(404).json({ msg: "Usuario no encontrado" });

            // En sistemas contables/ventas, es mejor desactivar que borrar físicamente
            // Pero si se desea borrar:
            await usuario.destroy();
            res.json({ msg: "Usuario eliminado correctamente" });
        } catch (error) {
            res.status(500).json({ msg: "Error al eliminar usuario" });
        }
    }
};

module.exports = userController;