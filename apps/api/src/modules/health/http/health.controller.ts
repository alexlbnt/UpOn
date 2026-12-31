import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import { ApiOperation, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import type { HealthResponse } from '@upon/contracts';
import type { FastifyReply } from 'fastify';
import { ZodResponse } from 'nestjs-zod';

import { Public } from '../../../common/decorators/public.js';
import { API_VERSION } from '../../../infra/config/version.js';
import { ReadinessService } from '../application/readiness.service.js';
import { HealthResponseDto } from './health.dto.js';

@Public()
@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly readiness: ReadinessService) {}

  @Get('live')
  @ApiOperation({ summary: 'O processo está de pé (não verifica dependências)' })
  @ZodResponse({ status: HttpStatus.OK, type: HealthResponseDto })
  live(): HealthResponse {
    return { status: 'ok', version: API_VERSION };
  }

  @Get('ready')
  @ApiOperation({ summary: 'A API e suas dependências podem receber tráfego' })
  @ZodResponse({ status: HttpStatus.OK, type: HealthResponseDto })
  @ApiServiceUnavailableResponse({
    description: 'Alguma dependência está fora do ar',
    type: HealthResponseDto.Output,
  })
  async ready(@Res({ passthrough: true }) reply: FastifyReply): Promise<HealthResponse> {
    const { status, checks } = await this.readiness.run();
    if (status === 'error') void reply.status(HttpStatus.SERVICE_UNAVAILABLE);
    return { status, version: API_VERSION, checks };
  }
}
