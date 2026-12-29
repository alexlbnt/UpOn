import {
  authTokensSchema,
  forgotPasswordRequestSchema,
  loginRequestSchema,
  registerRequestSchema,
  resendVerificationRequestSchema,
  resetPasswordRequestSchema,
  verifyEmailRequestSchema,
} from '@upon/contracts';
import { createZodDto } from 'nestjs-zod';

export class RegisterRequestDto extends createZodDto(registerRequestSchema) {}
export class LoginRequestDto extends createZodDto(loginRequestSchema) {}
export class AuthTokensDto extends createZodDto(authTokensSchema) {}
export class VerifyEmailRequestDto extends createZodDto(verifyEmailRequestSchema) {}
export class ResendVerificationRequestDto extends createZodDto(resendVerificationRequestSchema) {}
export class ForgotPasswordRequestDto extends createZodDto(forgotPasswordRequestSchema) {}
export class ResetPasswordRequestDto extends createZodDto(resetPasswordRequestSchema) {}
