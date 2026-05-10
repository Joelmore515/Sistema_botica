const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Venta = sequelize.define('Venta', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    fecha: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    tipo_comprobante: {
        type: DataTypes.ENUM('Boleta', 'Factura'),
        allowNull: false
    },
    total: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00
    },
    metodo_pago: {
        type: DataTypes.STRING, // Efectivo, Tarjeta, Yape/Plin
        allowNull: false
    },
    usuarioId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'usuarios',
            key: 'id'
        }
    }
}, {
    timestamps: true,
    tableName: 'ventas'
});

module.exports = Venta;