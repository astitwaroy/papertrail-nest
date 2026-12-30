import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';

const app = await NestFactory.create<NestExpressApplication>(AppModule);
// Serve the built React pages. The option lets /track open track.html.
app.useStaticAssets('dist/client', { extensions: ['html'] });
await app.listen(3000);
console.log('PaperTrail is running at http://localhost:3000');