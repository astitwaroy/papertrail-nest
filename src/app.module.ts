import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';
import { TrackController } from './track.controller.js';

@Module({
  controllers: [OrdersController, TrackController],
  providers: [OrdersService],
})
export class AppModule {}