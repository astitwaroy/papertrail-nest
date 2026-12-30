import { Controller, Get, Module } from '@nestjs/common';

@Controller('api/health')
class HealthController {
  @Get()
  check() {
    return { ok: true };
  }
}

@Module({ controllers: [HealthController] })
export class AppModule {}
