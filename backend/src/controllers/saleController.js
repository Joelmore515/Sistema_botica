const { Venta, DetalleVenta, Producto } = require('../models');
const { sequelize } = require('../config/database');

const saleController = {
    // 1. Crear una nueva venta (Proceso Atómico)
    crearVenta: async (req, res) => {
        // Iniciamos una transacción: Si algo falla, la base de datos vuelve a su estado anterior
        const t = await sequelize.transaction();

        try {
            const { tipo_comprobante, metodo_pago, productos } = req.body;
            const usuarioId = req.usuarioId; // Viene del middleware de auth.js

            let totalVenta = 0;

            // A. Creamos la cabecera de la venta
            const nuevaVenta = await Venta.create({
                tipo_comprobante,
                metodo_pago,
                usuarioId,
                total: 0 // Se actualizará al final del proceso
            }, { transaction: t });

            // B. Procesamos cada producto enviado desde el Frontend
            for (const item of productos) {
                const producto = await Producto.findByPk(item.productoId);

                // Validaciones de seguridad
                if (!producto) throw new Error(`Producto ${item.productoId} no existe`);
                
                if (producto.stock_actual < item.cantidad) {
                    throw new Error(`Stock insuficiente para: ${producto.nombre}. Disponible: ${producto.stock_actual}`);
                }

                const subtotal = producto.precio_venta * item.cantidad;
                totalVenta += subtotal;

                // C. Crear el detalle de la venta
                await DetalleVenta.create({
                    ventaId: nuevaVenta.id,
                    productoId: producto.id,
                    cantidad: item.cantidad,
                    precio_unitario: producto.precio_venta,
                    subtotal: subtotal
                }, { transaction: t });

                // D. DESCUENTO DE STOCK (Punto clave del caso práctico)
                await producto.update({
                    stock_actual: producto.stock_actual - item.cantidad
                }, { transaction: t });
            }

            // E. Actualizar el total final de la venta
            await nuevaVenta.update({ total: totalVenta }, { transaction: t });

            // Si llegamos aquí sin errores, confirmamos todos los cambios
            await t.commit();

            res.status(201).json({
                msg: "Venta procesada con éxito",
                data: { id: nuevaVenta.id, total: totalVenta }
            });

        } catch (error) {
            // Si ocurre CUALQUIER error, se deshacen todos los cambios (Rollback)
            await t.rollback();
            res.status(400).json({ msg: "Error al procesar la venta", error: error.message });
        }
    },

    // 2. Reporte de Ventas (Para métricas de efectividad)
    obtenerHistorial: async (req, res) => {
        try {
            const ventas = await Venta.findAll({
                include: [
                    { association: 'cajero', attributes: ['nombre_completo'] },
                    { 
                        association: 'detalles', 
                        include: [{ association: 'producto', attributes: ['nombre', 'categoria', 'principio_activo'] }] 
                    }
                ],
                order: [['createdAt', 'DESC']]
            });
            res.json(ventas);
        } catch (error) {
            res.status(500).json({ msg: "Error al obtener historial" });
        }
    }
};

module.exports = saleController;