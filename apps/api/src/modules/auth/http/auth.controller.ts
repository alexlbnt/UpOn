import { Body, Controller, Headers, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import {
  ApiAcceptedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { hours, Throttle, ThrottlerGuard } from '@nestjs/throttler';
import type { AuthTokens } from '@upon/contracts';
import { ZodResponse } from 'nestjs-zod';

import { EmailVerification } from '../application/email-verification.js';
import { LoginUser } from '../application/login-user.js';
import { PasswordReset } from '../application/password-reset.js';
import { RegisterUser } from '../application/register-user.js';
import {
  AuthTokensDto,
  ForgotPasswordRequestDto,
  LoginRequestDto,
  RegisterRequestDto,
  ResendVerificationRequestDto,
  ResetPasswordRequestDto,
  VerifyEmailRequestDto,
} from './auth.dto.js';

const SAME_RESPONSE = 'A resposta é a mesma, exista ou não uma conta com o e-mail';

/** Limite por IP: 10 por minuto em cada rota (padrão do `throttlerModule`), salvo `@Throttle`. */
@ApiTags('auth')
@Controller('auth')
@UseGuards(ThrottlerGuard)
export class AuthController {
  constructor(
    private readonly registerUser: RegisterUser,
    private readonly loginUser: LoginUser,
    private readonly emailVerification: EmailVerification,
    private readonly passwordReset: PasswordReset,
  ) {}

  @Post('register')
  @HttpCode(HttpStatus.ACCEPTED)
  @Throttle({ default: { limit: 10, ttl: hours(1) } })
  @ApiOperation({ summary: 'Cria a conta e envia o e-mail de verificação' })
  @ApiAcceptedResponse({ description: SAME_RESPONSE })
  async register(@Body() body: RegisterRequestDto): Promise<void> {
    await this.registerUser.execute(body);
  }

  @Post('login')
  @ApiOperation({ summary: 'Entra com e-mail e senha' })
  @ZodResponse({ status: HttpStatus.OK, type: AuthTokensDto })
  login(
    @Body() body: LoginRequestDto,
    @Headers('user-agent') userAgent: string | undefined,
  ): Promise<AuthTokens> {
    return this.loginUser.execute(body, userAgent);
  }

  @Post('verify-email')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Confirma o e-mail com o token recebido' })
  @ApiNoContentResponse({ description: 'E-mail verificado' })
  async verifyEmail(@Body() { token }: VerifyEmailRequestDto): Promise<void> {
    await this.emailVerification.verify(token);
  }

  @Post('resend-verification')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: hours(1) } })
  @ApiOperation({ summary: 'Envia um novo link de verificação; o anterior deixa de valer' })
  @ApiOkResponse({ description: SAME_RESPONSE })
  resendVerification(@Body() { email }: ResendVerificationRequestDto): void {
    this.emailVerification.resend(email);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: hours(1) } })
  @ApiOperation({ summary: 'Envia o link para criar uma nova senha' })
  @ApiOkResponse({ description: SAME_RESPONSE })
  forgotPassword(@Body() { email }: ForgotPasswordRequestDto): void {
    this.passwordReset.request(email);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Troca a senha com o token recebido e encerra todas as sessões' })
  @ApiNoContentResponse({ description: 'Senha trocada' })
  async resetPassword(@Body() { token, password }: ResetPasswordRequestDto): Promise<void> {
    await this.passwordReset.reset(token, password);
  }
}
