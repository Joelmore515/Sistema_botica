const Usuario = require('./Usuario');
const Producto = require('./Producto');
const Venta = require('./Venta');
const DetalleVenta = require('./DetalleVenta');

// --- Definición de Relaciones ---

// 1. Usuario -> Ventas (Un empleado realiza muchas ventas)
Usuario.hasMany(Venta, { foreignKey: 'usuarioId', as: 'ventas' });
Venta.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'cajero' });

// 2. Venta -> DetalleVenta (Una venta tiene muchos productos listados)
Venta.hasMany(DetalleVenta, { foreignKey: 'ventaId', as: 'detalles' });
DetalleVenta.belongsTo(Venta, { foreignKey: 'ventaId' });

// 3. Producto -> DetalleVenta (Un producto puede aparecer en muchos detalles)
Producto.hasMany(DetalleVenta, { foreignKey: 'productoId' });
DetalleVenta.belongsTo(Producto, { foreignKey: 'productoId', as: 'producto' });

// --- Exportación ---
module.exports = {
    Usuario,
    Producto,
    Venta,
    DetalleVenta
};