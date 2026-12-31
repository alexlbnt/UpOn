import { Controller, Get, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { MeResponse } from '@upon/contracts';
import { ZodResponse } from 'nestjs-zod';

import type { AuthenticatedUser } from '../../../common/auth/authenticated-user.js';
import { CurrentUser } from '../../../common/decorators/current-user.js';
import { GetMe } from '../application/get-me.js';
import { MeResponseDto } from './me.dto.js';

@ApiTags('me')
@Controller('me')
export class MeController {
  constructor(private readonly getMe: GetMe) {}

  @Get()
  @ApiOperation({ summary: 'Conta logada e seus vínculos de lojista' })
  @ZodResponse({ status: HttpStatus.OK, type: MeResponseDto })
  get(@CurrentUser() user: AuthenticatedUser): Promise<MeResponse> {
    return this.getMe.execute(user.id);
  }
}
