const app = require('./app');
const { connectDB, sequelize } = require('./config/database');
require('dotenv').config();

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    // 1. Conectar a la base de datos
    await connectDB();

    // 2. Sincronizar modelos con la base de datos
    // 'alter: true' ajusta las tablas si cambias algo en los modelos
    await sequelize.sync({ alter: true });
    console.log('Modelos sincronizados con la base de datos.');

    // 3. Iniciar el servidor
    app.listen(PORT, () => {
        console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
};

startServer();