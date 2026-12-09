import express, { urlencoded } from "express"
import cors from 'cors';
import {jsonParseErrorHandler} from "./middleware/excepcion/jsonParseErrorHandler.js";
import swaggerUi from "swagger-ui-express";

//locations


//Routes Import
import mainRouter from './routes/indexRouters.js'

import https from "https";
import http from "http";

import fs from "fs";

const app = express();
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);

app.use(cors({
    origin: 'http://localhost:8050', // Origen válido
    credentials: true, // Permitir envío de cookies o credenciales
}));

// Cargar certificados HTTP
/*
const options = {
    key: fs.readFileSync('nginx.key'),
    cert: fs.readFileSync('nginx.crt'),
};

 */

app.use(express.json());
app.use(urlencoded({ extended: true }));

import SwaggerParser from '@apidevtools/swagger-parser';
import { fileURLToPath } from 'url';
import { URL } from 'url';
import {databaseErrorHandler} from "./middleware/excepcion/databaseErrorHandler.js";
import {GlobalErrorHandler} from "./middleware/excepcion/globalErrorHandler.js";


const swaggerPath = fileURLToPath(new URL('./docs/swagger.yaml', import.meta.url));

const swaggerDocument = await SwaggerParser.dereference(swaggerPath);



if (process.env.NODE_ENV !== 'production') {
    app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

    app.get('/api-docs.yaml', (req, res) => {
        res.sendFile(swaggerPath);
    });

    app.get('/api-docs.json', (req, res) => {
        res.json(swaggerDocument);
    });
}

//Routes
app.use('/api', mainRouter);

//middleware formato json invalido.
app.use(jsonParseErrorHandler);
app.use(databaseErrorHandler);
app.use(GlobalErrorHandler);
/*
https.createServer(options, app).listen(3000, () => {
    console.log('Servidor HTTPS escuchando en https://localhost:3000/api-docs');
});

https.createServer(app).listen(3000, () => {
    console.log('Servidor HTTPS escuchando en https://localhost:3000/api-docs');
});
*/
http.createServer(app).listen(3000, () => {
    console.log('Servidor HTTP escuchando en http://localhost:3000/');
});
