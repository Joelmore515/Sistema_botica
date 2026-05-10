const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Producto = sequelize.define('Producto', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    cod_prod: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false
    },
    nombre: {
        type: DataTypes.STRING,
        allowNull: false
    },
    categoria: {
        type: DataTypes.STRING
    },
    forma_farmaceutica: {
        type: DataTypes.STRING
    },
    presentacion: {
        type: DataTypes.STRING
    },
    fraccion: {
        type: DataTypes.INTEGER,
        defaultValue: 1
    },
    registro_sanitario: {
        type: DataTypes.STRING
    },
    principio_activo: {
        type: DataTypes.STRING
    },
    // --- Campos Operativos para la Botica ---
    precio_venta: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00
    },
    stock_actual: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        validate: {
            min: 0
        }
    },
    stock_minimo: {
        type: DataTypes.INTEGER,
        defaultValue: 10
    },
    situacion: {
        type: DataTypes.STRING,
        defaultValue: 'ACT'
    }
}, {
    timestamps: true, // Crea createdAt y updatedAt automáticamente
    tableName: 'productos'
});

module.exports = Producto;