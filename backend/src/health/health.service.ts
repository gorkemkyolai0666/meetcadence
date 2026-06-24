import { Injectable } from '@nestjs/common';

@Injectable()
export class HealthService {
  check() {
    return {
      status: 'ok',
      service: 'meetcadence-api',
      timestamp: new Date().toISOString(),
    };
  }
}
