import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import express from 'express';
import { AppModule } from './app.module.js';
import { setupApp } from './setup.js';

/** En Vercel no se abre un puerto: api/index.mjs entrega cada petición a este servidor. */
const server = express();
const app = await NestFactory.create(AppModule, new ExpressAdapter(server));
setupApp(app);
await app.init();

export default server;
