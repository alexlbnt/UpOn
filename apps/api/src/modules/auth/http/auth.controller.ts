import {
  Body,
  Controller,
  Header,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiAcceptedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { hours, minutes, Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { type AuthTokens, SessionClient } from '@upon/contracts';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { ZodResponse } from 'nestjs-zod';

import type { AuthenticatedUser } from '../../../common/auth/authenticated-user.js';
import { CurrentUser } from '../../../common/decorators/current-user.js';
import { Public } from '../../../common/decorators/public.js';
import { EmailVerification } from '../application/email-verification.js';
import { LoginUser } from '../application/login-user.js';
import { Logout } from '../application/logout.js';
import { PasswordReset } from '../application/password-reset.js';
import type { IssuedTokens } from '../application/ports.js';
import { RefreshSession } from '../application/refresh-session.js';
import { RegisterUser } from '../application/register-user.js';
import { unauthenticated } from '../domain/errors.js';
import {
  AuthTokensDto,
  ForgotPasswordRequestDto,
  LoginRequestDto,
  RefreshRequestDto,
  RegisterRequestDto,
  ResendVerificationRequestDto,
  ResetPasswordRequestDto,
  VerifyEmailRequestDto,
} from './auth.dto.js';
import { WebSession } from './web-session.js';

const USER_AGENT_MAX_LENGTH = 255;
const SAME_RESPONSE = 'A resposta é a mesma, exista ou não uma conta com o e-mail';

/** Limite por IP: 10 por minuto em cada rota (padrão do `throttlerModule`), salvo `@Throttle`. */
@ApiTags('auth')
@Controller('auth')
@UseGuards(ThrottlerGuard)
export class AuthController {
  constructor(
    private readonly registerUser: RegisterUser,
    private readonly loginUser: LoginUser,
    private readonly refreshSession: RefreshSession,
    private readonly logoutUser: Logout,
    private readonly webSession: WebSession,
    private readonly emailVerification: EmailVerification,
    private readonly passwordReset: PasswordReset,
  ) {}

  @Public()
  @Post('register')
  @HttpCode(HttpStatus.ACCEPTED)
  @Throttle({ default: { limit: 10, ttl: hours(1) } })
  @ApiOperation({ summary: 'Cria a conta e envia o e-mail de verificação' })
  @ApiAcceptedResponse({ description: SAME_RESPONSE })
  async register(@Body() body: RegisterRequestDto): Promise<void> {
    await this.registerUser.execute(body);
  }

  @Public()
  @Post('login')
  @Header('Cache-Control', 'no-store')
  @ApiOperation({
    summary: 'Entra com e-mail e senha',
    description:
      'Com `client: WEB`, o refresh token vai só em cookie, e a chamada exige `Origin` permitida e o cabeçalho `X-Upon-CSRF`.',
  })
  @ZodResponse({ status: HttpStatus.OK, type: AuthTokensDto })
  async login(
    @Body() body: LoginRequestDto,
    @Headers('user-agent') userAgent: string | undefined,
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ): Promise<AuthTokens> {
    if (body.client === SessionClient.WEB) this.webSession.assertTrusted(request);
    const tokens = await this.loginUser.execute(body, trimUserAgent(userAgent));
    return this.deliver(tokens, body.client, reply);
  }

  @Public()
  @Post('refresh')
  // Mais folgado: muitos aparelhos podem sair pelo mesmo IP da operadora.
  @Throttle({ default: { limit: 60, ttl: minutes(1) } })
  @Header('Cache-Control', 'no-store')
  @ApiOperation({
    summary: 'Troca o refresh token por um novo par de tokens',
    description:
      'O app envia o token no corpo. O painel envia `{}`, com o cookie, uma `Origin` permitida e o cabeçalho `X-Upon-CSRF`. Reusar um token já trocado encerra a sessão.',
  })
  @ZodResponse({ status: HttpStatus.OK, type: AuthTokensDto })
  async refresh(
    @Body() body: RefreshRequestDto,
    @Headers('user-agent') userAgent: string | undefined,
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ): Promise<AuthTokens> {
    const client = body.refreshToken ? SessionClient.MOBILE : SessionClient.WEB;
    if (client === SessionClient.WEB) this.webSession.assertTrusted(request);
    const refreshToken = body.refreshToken ?? this.webSession.read(request);
    if (!refreshToken) throw unauthenticated();
    const tokens = await this.refreshSession.execute(
      refreshToken,
      client,
      trimUserAgent(userAgent),
    );
    return this.deliver(tokens, client, reply);
  }

  @Public()
  @Post('verify-email')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Confirma o e-mail com o token recebido' })
  @ApiNoContentResponse({ description: 'E-mail verificado' })
  async verifyEmail(@Body() { token }: VerifyEmailRequestDto): Promise<void> {
    await this.emailVerification.verify(token);
  }

  @Public()
  @Post('resend-verification')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: hours(1) } })
  @ApiOperation({ summary: 'Envia um novo link de verificação; o anterior deixa de valer' })
  @ApiOkResponse({ description: SAME_RESPONSE })
  resendVerification(@Body() { email }: ResendVerificationRequestDto): void {
    this.emailVerification.resend(email);
  }

  @Public()
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: hours(1) } })
  @ApiOperation({ summary: 'Envia o link para criar uma nova senha' })
  @ApiOkResponse({ description: SAME_RESPONSE })
  forgotPassword(@Body() { email }: ForgotPasswordRequestDto): void {
    this.passwordReset.request(email);
  }

  @Public()
  @Post('reset-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Troca a senha com o token recebido e encerra todas as sessões' })
  @ApiNoContentResponse({ description: 'Senha trocada' })
  async resetPassword(@Body() { token, password }: ResetPasswordRequestDto): Promise<void> {
    await this.passwordReset.reset(token, password);
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Encerra a sessão deste aparelho' })
  @ApiNoContentResponse({ description: 'Sessão encerrada' })
  async logout(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) reply: FastifyReply,
  ): Promise<void> {
    await this.logoutUser.current(user);
    this.webSession.clear(reply);
  }

  @Post('logout-all')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Encerra as sessões de todos os aparelhos, inclusive deste' })
  @ApiNoContentResponse({ description: 'Sessões encerradas' })
  async logoutAll(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) reply: FastifyReply,
  ): Promise<void> {
    await this.logoutUser.all(user);
    this.webSession.clear(reply);
  }

  /** O refresh do painel nunca vai no corpo, onde um script da página o leria. */
  private deliver(tokens: IssuedTokens, client: SessionClient, reply: FastifyReply): AuthTokens {
    if (client === SessionClient.MOBILE) return tokens;
    const { refreshToken, ...body } = tokens;
    this.webSession.write(reply, refreshToken);
    return body;
  }
}

const trimUserAgent = (value: string | undefined) => value?.slice(0, USER_AGENT_MAX_LENGTH);
