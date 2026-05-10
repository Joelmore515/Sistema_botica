module.exports = (err, req, res, next) => {
    console.error('Error:', err.message);
    console.error(err.stack);
    
    // Manejo específico de errores de Sequelize
    if (err.name === 'SequelizeValidationError') {
        return res.status(400).json({
            error: "Error de validación",
            details: err.errors.map(e => e.message)
        });
    }
    
    if (err.name === 'SequelizeUniqueConstraintError') {
        return res.status(400).json({
            error: "Dato duplicado",
            details: err.errors.map(e => e.message)
        });
    }
    
    res.status(500).json({
        error: "Error interno del servidor"
    });
};