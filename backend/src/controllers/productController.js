const { Producto } = require('../models');
const { sequelize } = require('../config/database');
const { Op } = require('sequelize');

const productController = {
    // 1. Listar todos los productos (con paginación simple)
    listar: async (req, res) => {
        try {
            const { page = 1, limit = 10 } = req.query;
            const offset = (page - 1) * limit;

            const { count, rows } = await Producto.findAndCountAll({
                limit: parseInt(limit),
                offset: parseInt(offset),
                order: [['nombre', 'ASC']]
            });

            res.json({
                total: count,
                paginas: Math.ceil(count / limit),
                data: rows
            });
        } catch (error) {
            res.status(500).json({ msg: "Error al obtener productos" });
        }
    },

    // 2. Búsqueda Avanzada (Nombre o Principio Activo del Excel)
    buscar: async (req, res) => {
        try {
            const { q } = req.query; // El término de búsqueda
            if (!q) return res.status(400).json({ msg: "Falta el término de búsqueda" });

            const productos = await Producto.findAll({
                where: {
                    [Op.or]: [
                        { nombre: { [Op.like]: `%${q}%` } },
                        { principio_activo: { [Op.like]: `%${q}%` } },
                        { cod_prod: { [Op.like]: `%${q}%` } }
                    ]
                },
                limit: 20
            });

            res.json(productos);
        } catch (error) {
            res.status(500).json({ msg: "Error en la búsqueda", error: error.message });
        }
    },

    // 3. Módulo de Alertas (Punto clave del caso práctico)
    obtenerAlertas: async (req, res) => {
        try {
            // Buscamos productos donde el stock actual sea menor o igual al mínimo
            const alertas = await Producto.findAll({
                where: {
                    stock_actual: {
                        [Op.lte]: sequelize.col('stock_minimo')
                    },
                    situacion: 'ACT'
                },
                order: [['stock_actual', 'ASC']]
            });

            res.json({
                total_alertas: alertas.length,
                productos: alertas
            });
        } catch (error) {
            res.status(500).json({ msg: "Error al obtener alertas de stock" });
        }
    },

    // 4. Actualizar Stock / Precio (Gestión rápida)
    actualizar: async (req, res) => {
        try {
            const { id } = req.params;
            const producto = await Producto.findByPk(id);
            if (!producto) return res.status(404).json({ msg: "Producto no encontrado" });

            await producto.update(req.body);

            res.json({ msg: "Producto actualizado correctamente", producto });
        } catch (error) {
            res.status(500).json({ msg: "Error al actualizar" });
        }
    },

    // 5. Crear Producto (Para agregar nuevos desde el catálogo)
    crear: async (req, res) => {
        try {
            const nuevo = await Producto.create(req.body);
            res.status(201).json(nuevo);
        } catch (error) {
            res.status(400).json({ msg: "Error al crear producto", error: error.message });
        }
    },

    // 6. Eliminar Producto (Borrado permanente)
    eliminar: async (req, res) => {
        try {
            const { id } = req.params;
            const producto = await Producto.findByPk(id);
            if (!producto) return res.status(404).json({ msg: "Producto no encontrado" });

            await producto.destroy();
            res.json({ msg: "Producto eliminado correctamente" });
        } catch (error) {
            res.status(500).json({ msg: "Error al eliminar producto", error: error.message });
        }
    }
};

module.exports = productController;