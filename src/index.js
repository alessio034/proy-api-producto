const config = require('./config');   // primero: carga el .env
const express = require('express');
const app = express();
const puerto = config.PORT;
const routes = require('./routes/index');
const cors = require('cors');
const morgan = require('morgan');

app.use(morgan('dev'));
app.use(cors());             // debe ir ANTES de las rutas para que el navegador pueda consumir la API
app.use(express.json());     // para leer los datos que llegan en el body (POST/PUT)
app.use('/api', routes);     // todas las rutas empiezan con /api

app.listen(puerto, function () {
  console.log('Servidor iniciado en http://127.0.0.1:' + puerto);
});