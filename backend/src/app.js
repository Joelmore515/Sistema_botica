//archivo principal del servidor
//Configurar express 
require ("dotenv").config();
const express = require('express');
const cors = require('cors'); // permitir conectar frontend / backend
const helmet = require('helmet'); // seguridad proteger http


//inicializar la app 
const app = express();

//middleware para leer json(APIS)
app.use(express.json());
app.use(cors()); //seguridad basica 
app.use(helmet()); //seguridad

//rutas
const routes = require('./routes');
const ProductRoutes = require('./routes/productRoutes');
const SaleRoutes = require('./routes/saleRoutes');
const UserRoutes = require('./routes/userRoutes');
app.use('/api',routes);
app.use('/api/Producto',ProductRoutes);
app.use('/api/Venta',SaleRoutes);
app.use('/api/Usuario',UserRoutes);

//Ruta de prueba
app.get('/', (req,res)=>{
  res.send("API funcionando");
});

// Middleware de manejo de errores (debe ir al final)
const errorHandler = require('./middlewares/errorHandler');
app.use(errorHandler);

//Para usar en el server.js 
module.exports = app;