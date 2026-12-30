import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';

const app = await NestFactory.create<NestExpressApplication>(AppModule);
// Serve the built React pages.
app.useStaticAssets('dist/client');
await app.listen(3000);
console.log('PaperTrail is running at http://localhost:3000');