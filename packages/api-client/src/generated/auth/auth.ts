/**
 * @generated pelo Orval a partir de docs/api/openapi.json.
 * Não edite: rode `pnpm api:generate` na raiz.
 */
import {
  useMutation
} from '@tanstack/react-query';
import type {
  MutationFunction,
  QueryClient,
  UseMutationOptions,
  UseMutationResult
} from '@tanstack/react-query';

import type {
  AuthTokens
} from '../model/authTokens.js';

import type {
  ForgotPasswordRequest
} from '../model/forgotPasswordRequest.js';

import type {
  LoginRequest
} from '../model/loginRequest.js';

import type {
  ProblemDetails
} from '../model/problemDetails.js';

import type {
  RefreshRequest
} from '../model/refreshRequest.js';

import type {
  RegisterRequest
} from '../model/registerRequest.js';

import type {
  ResendVerificationRequest
} from '../model/resendVerificationRequest.js';

import type {
  ResetPasswordRequest
} from '../model/resetPasswordRequest.js';

import type {
  VerifyEmailRequest
} from '../model/verifyEmailRequest.js';

import { request } from '../../http/request.js';
import type { ErrorType } from '../../http/request.js';


type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];


const getHeaders = (...sources: (RequestInit['headers'] | Record<string, string | number | boolean | bigint | readonly string[] | undefined>)[]) => {
  const seen = new Set<string>();
  const layers: [string, string | readonly string[]][][] = [];
  for (const source of sources.reverse()) {
    if (!source) continue;
    const entries = source instanceof Headers
      ? source.entries()
      : Symbol.iterator in source
        ? Array.from(source as Iterable<Iterable<string>>, (entry) => Array.from(entry) as [string, string])
        : Object.entries<string | number | boolean | bigint | readonly string[] | undefined>(source);
    const layer: [string, string | readonly string[]][] = [];
    for (const [name, value] of entries) {
      if (value !== undefined && !seen.has(name.toLowerCase())) layer.push([name, typeof value === 'object' ? value : String(value)]);
    }
    for (const [name] of layer) seen.add(name.toLowerCase());
    layers.push(layer);
  }
  return Object.fromEntries(layers.reverse().flat()) as Extract<RequestInit['headers'], Record<string, unknown>>;
};


export const getAuthForgotPasswordUrl = () => {




  return `/v1/auth/forgot-password`
}

/**
 * @summary Envia o link para criar uma nova senha
 */
export const authForgotPassword = async (forgotPasswordRequest: ForgotPasswordRequest, options?: Parameters<typeof request>[1]): Promise<void> => {

  return request<void>(getAuthForgotPasswordUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(forgotPasswordRequest)
  }
);}





export const getAuthForgotPasswordMutationKey = () => ['authForgotPassword'] as const;

export const getAuthForgotPasswordMutationOptions = <TError = ErrorType<ProblemDetails>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authForgotPassword>>, TError,AuthForgotPasswordMutationVariables, TContext>, request?: SecondParameter<typeof request>}
): UseMutationOptions<Awaited<ReturnType<typeof authForgotPassword>>, TError,AuthForgotPasswordMutationVariables, TContext> => {

const mutationKey = getAuthForgotPasswordMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof authForgotPassword>>, AuthForgotPasswordMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  authForgotPassword(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AuthForgotPasswordMutationResult = NonNullable<Awaited<ReturnType<typeof authForgotPassword>>>
    export type AuthForgotPasswordMutationBody = ForgotPasswordRequest
    export type AuthForgotPasswordMutationError = ErrorType<ProblemDetails>
    export type AuthForgotPasswordMutationVariables = {data: ForgotPasswordRequest}

    /** @summary Envia o link para criar uma nova senha */
export const useAuthForgotPassword = <TError = ErrorType<ProblemDetails>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authForgotPassword>>, TError,AuthForgotPasswordMutationVariables, TContext>, request?: SecondParameter<typeof request>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof authForgotPassword>>,
        TError,
        AuthForgotPasswordMutationVariables,
        TContext
      > => {
      return useMutation(getAuthForgotPasswordMutationOptions(options), queryClient);
    }
    export const getAuthLoginUrl = () => {




  return `/v1/auth/login`
}

/**
 * Com `client: WEB`, o refresh token vai só em cookie, e a chamada exige `Origin` permitida e o cabeçalho `X-Upon-CSRF`.
 * @summary Entra com e-mail e senha
 */
export const authLogin = async (loginRequest: LoginRequest, options?: Parameters<typeof request>[1]): Promise<AuthTokens> => {

  return request<AuthTokens>(getAuthLoginUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(loginRequest)
  }
);}





export const getAuthLoginMutationKey = () => ['authLogin'] as const;

export const getAuthLoginMutationOptions = <TError = ErrorType<ProblemDetails>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authLogin>>, TError,AuthLoginMutationVariables, TContext>, request?: SecondParameter<typeof request>}
): UseMutationOptions<Awaited<ReturnType<typeof authLogin>>, TError,AuthLoginMutationVariables, TContext> => {

const mutationKey = getAuthLoginMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof authLogin>>, AuthLoginMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  authLogin(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AuthLoginMutationResult = NonNullable<Awaited<ReturnType<typeof authLogin>>>
    export type AuthLoginMutationBody = LoginRequest
    export type AuthLoginMutationError = ErrorType<ProblemDetails>
    export type AuthLoginMutationVariables = {data: LoginRequest}

    /**
 * Com `client: WEB`, o refresh token vai só em cookie, e a chamada exige `Origin` permitida e o cabeçalho `X-Upon-CSRF`.
 * @summary Entra com e-mail e senha
 */
export const useAuthLogin = <TError = ErrorType<ProblemDetails>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authLogin>>, TError,AuthLoginMutationVariables, TContext>, request?: SecondParameter<typeof request>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof authLogin>>,
        TError,
        AuthLoginMutationVariables,
        TContext
      > => {
      return useMutation(getAuthLoginMutationOptions(options), queryClient);
    }
    export const getAuthLogoutUrl = () => {




  return `/v1/auth/logout`
}

/**
 * @summary Encerra a sessão deste aparelho
 */
export const authLogout = async ( options?: Parameters<typeof request>[1]): Promise<void> => {

  return request<void>(getAuthLogoutUrl(),
  {
    ...options,
    method: 'POST'


  }
);}





export const getAuthLogoutMutationKey = () => ['authLogout'] as const;

export const getAuthLogoutMutationOptions = <TError = ErrorType<ProblemDetails>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authLogout>>, TError,void, TContext>, request?: SecondParameter<typeof request>}
): UseMutationOptions<Awaited<ReturnType<typeof authLogout>>, TError,void, TContext> => {

const mutationKey = getAuthLogoutMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof authLogout>>, void> = () => {


          return  authLogout(requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AuthLogoutMutationResult = NonNullable<Awaited<ReturnType<typeof authLogout>>>

    export type AuthLogoutMutationError = ErrorType<ProblemDetails>


    /** @summary Encerra a sessão deste aparelho */
export const useAuthLogout = <TError = ErrorType<ProblemDetails>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authLogout>>, TError,void, TContext>, request?: SecondParameter<typeof request>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof authLogout>>,
        TError,
        void,
        TContext
      > => {
      return useMutation(getAuthLogoutMutationOptions(options), queryClient);
    }
    export const getAuthLogoutAllUrl = () => {




  return `/v1/auth/logout-all`
}

/**
 * @summary Encerra as sessões de todos os aparelhos, inclusive deste
 */
export const authLogoutAll = async ( options?: Parameters<typeof request>[1]): Promise<void> => {

  return request<void>(getAuthLogoutAllUrl(),
  {
    ...options,
    method: 'POST'


  }
);}





export const getAuthLogoutAllMutationKey = () => ['authLogoutAll'] as const;

export const getAuthLogoutAllMutationOptions = <TError = ErrorType<ProblemDetails>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authLogoutAll>>, TError,void, TContext>, request?: SecondParameter<typeof request>}
): UseMutationOptions<Awaited<ReturnType<typeof authLogoutAll>>, TError,void, TContext> => {

const mutationKey = getAuthLogoutAllMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof authLogoutAll>>, void> = () => {


          return  authLogoutAll(requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AuthLogoutAllMutationResult = NonNullable<Awaited<ReturnType<typeof authLogoutAll>>>

    export type AuthLogoutAllMutationError = ErrorType<ProblemDetails>


    /** @summary Encerra as sessões de todos os aparelhos, inclusive deste */
export const useAuthLogoutAll = <TError = ErrorType<ProblemDetails>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authLogoutAll>>, TError,void, TContext>, request?: SecondParameter<typeof request>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof authLogoutAll>>,
        TError,
        void,
        TContext
      > => {
      return useMutation(getAuthLogoutAllMutationOptions(options), queryClient);
    }
    export const getAuthRefreshUrl = () => {




  return `/v1/auth/refresh`
}

/**
 * O app envia o token no corpo. O painel envia `{}`, com o cookie, uma `Origin` permitida e o cabeçalho `X-Upon-CSRF`. Reusar um token já trocado encerra a sessão.
 * @summary Troca o refresh token por um novo par de tokens
 */
export const authRefresh = async (refreshRequest: RefreshRequest, options?: Parameters<typeof request>[1]): Promise<AuthTokens> => {

  return request<AuthTokens>(getAuthRefreshUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(refreshRequest)
  }
);}





export const getAuthRefreshMutationKey = () => ['authRefresh'] as const;

export const getAuthRefreshMutationOptions = <TError = ErrorType<ProblemDetails>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authRefresh>>, TError,AuthRefreshMutationVariables, TContext>, request?: SecondParameter<typeof request>}
): UseMutationOptions<Awaited<ReturnType<typeof authRefresh>>, TError,AuthRefreshMutationVariables, TContext> => {

const mutationKey = getAuthRefreshMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof authRefresh>>, AuthRefreshMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  authRefresh(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AuthRefreshMutationResult = NonNullable<Awaited<ReturnType<typeof authRefresh>>>
    export type AuthRefreshMutationBody = RefreshRequest
    export type AuthRefreshMutationError = ErrorType<ProblemDetails>
    export type AuthRefreshMutationVariables = {data: RefreshRequest}

    /**
 * O app envia o token no corpo. O painel envia `{}`, com o cookie, uma `Origin` permitida e o cabeçalho `X-Upon-CSRF`. Reusar um token já trocado encerra a sessão.
 * @summary Troca o refresh token por um novo par de tokens
 */
export const useAuthRefresh = <TError = ErrorType<ProblemDetails>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authRefresh>>, TError,AuthRefreshMutationVariables, TContext>, request?: SecondParameter<typeof request>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof authRefresh>>,
        TError,
        AuthRefreshMutationVariables,
        TContext
      > => {
      return useMutation(getAuthRefreshMutationOptions(options), queryClient);
    }
    export const getAuthRegisterUrl = () => {




  return `/v1/auth/register`
}

/**
 * @summary Cria a conta e envia o e-mail de verificação
 */
export const authRegister = async (registerRequest: RegisterRequest, options?: Parameters<typeof request>[1]): Promise<void> => {

  return request<void>(getAuthRegisterUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(registerRequest)
  }
);}





export const getAuthRegisterMutationKey = () => ['authRegister'] as const;

export const getAuthRegisterMutationOptions = <TError = ErrorType<ProblemDetails>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authRegister>>, TError,AuthRegisterMutationVariables, TContext>, request?: SecondParameter<typeof request>}
): UseMutationOptions<Awaited<ReturnType<typeof authRegister>>, TError,AuthRegisterMutationVariables, TContext> => {

const mutationKey = getAuthRegisterMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof authRegister>>, AuthRegisterMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  authRegister(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AuthRegisterMutationResult = NonNullable<Awaited<ReturnType<typeof authRegister>>>
    export type AuthRegisterMutationBody = RegisterRequest
    export type AuthRegisterMutationError = ErrorType<ProblemDetails>
    export type AuthRegisterMutationVariables = {data: RegisterRequest}

    /** @summary Cria a conta e envia o e-mail de verificação */
export const useAuthRegister = <TError = ErrorType<ProblemDetails>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authRegister>>, TError,AuthRegisterMutationVariables, TContext>, request?: SecondParameter<typeof request>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof authRegister>>,
        TError,
        AuthRegisterMutationVariables,
        TContext
      > => {
      return useMutation(getAuthRegisterMutationOptions(options), queryClient);
    }
    export const getAuthResendVerificationUrl = () => {




  return `/v1/auth/resend-verification`
}

/**
 * @summary Envia um novo link de verificação; o anterior deixa de valer
 */
export const authResendVerification = async (resendVerificationRequest: ResendVerificationRequest, options?: Parameters<typeof request>[1]): Promise<void> => {

  return request<void>(getAuthResendVerificationUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(resendVerificationRequest)
  }
);}





export const getAuthResendVerificationMutationKey = () => ['authResendVerification'] as const;

export const getAuthResendVerificationMutationOptions = <TError = ErrorType<ProblemDetails>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authResendVerification>>, TError,AuthResendVerificationMutationVariables, TContext>, request?: SecondParameter<typeof request>}
): UseMutationOptions<Awaited<ReturnType<typeof authResendVerification>>, TError,AuthResendVerificationMutationVariables, TContext> => {

const mutationKey = getAuthResendVerificationMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof authResendVerification>>, AuthResendVerificationMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  authResendVerification(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AuthResendVerificationMutationResult = NonNullable<Awaited<ReturnType<typeof authResendVerification>>>
    export type AuthResendVerificationMutationBody = ResendVerificationRequest
    export type AuthResendVerificationMutationError = ErrorType<ProblemDetails>
    export type AuthResendVerificationMutationVariables = {data: ResendVerificationRequest}

    /** @summary Envia um novo link de verificação; o anterior deixa de valer */
export const useAuthResendVerification = <TError = ErrorType<ProblemDetails>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authResendVerification>>, TError,AuthResendVerificationMutationVariables, TContext>, request?: SecondParameter<typeof request>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof authResendVerification>>,
        TError,
        AuthResendVerificationMutationVariables,
        TContext
      > => {
      return useMutation(getAuthResendVerificationMutationOptions(options), queryClient);
    }
    export const getAuthResetPasswordUrl = () => {




  return `/v1/auth/reset-password`
}

/**
 * @summary Troca a senha com o token recebido e encerra todas as sessões
 */
export const authResetPassword = async (resetPasswordRequest: ResetPasswordRequest, options?: Parameters<typeof request>[1]): Promise<void> => {

  return request<void>(getAuthResetPasswordUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(resetPasswordRequest)
  }
);}





export const getAuthResetPasswordMutationKey = () => ['authResetPassword'] as const;

export const getAuthResetPasswordMutationOptions = <TError = ErrorType<ProblemDetails>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authResetPassword>>, TError,AuthResetPasswordMutationVariables, TContext>, request?: SecondParameter<typeof request>}
): UseMutationOptions<Awaited<ReturnType<typeof authResetPassword>>, TError,AuthResetPasswordMutationVariables, TContext> => {

const mutationKey = getAuthResetPasswordMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof authResetPassword>>, AuthResetPasswordMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  authResetPassword(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AuthResetPasswordMutationResult = NonNullable<Awaited<ReturnType<typeof authResetPassword>>>
    export type AuthResetPasswordMutationBody = ResetPasswordRequest
    export type AuthResetPasswordMutationError = ErrorType<ProblemDetails>
    export type AuthResetPasswordMutationVariables = {data: ResetPasswordRequest}

    /** @summary Troca a senha com o token recebido e encerra todas as sessões */
export const useAuthResetPassword = <TError = ErrorType<ProblemDetails>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authResetPassword>>, TError,AuthResetPasswordMutationVariables, TContext>, request?: SecondParameter<typeof request>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof authResetPassword>>,
        TError,
        AuthResetPasswordMutationVariables,
        TContext
      > => {
      return useMutation(getAuthResetPasswordMutationOptions(options), queryClient);
    }
    export const getAuthVerifyEmailUrl = () => {




  return `/v1/auth/verify-email`
}

/**
 * @summary Confirma o e-mail com o token recebido
 */
export const authVerifyEmail = async (verifyEmailRequest: VerifyEmailRequest, options?: Parameters<typeof request>[1]): Promise<void> => {

  return request<void>(getAuthVerifyEmailUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(verifyEmailRequest)
  }
);}





export const getAuthVerifyEmailMutationKey = () => ['authVerifyEmail'] as const;

export const getAuthVerifyEmailMutationOptions = <TError = ErrorType<ProblemDetails>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authVerifyEmail>>, TError,AuthVerifyEmailMutationVariables, TContext>, request?: SecondParameter<typeof request>}
): UseMutationOptions<Awaited<ReturnType<typeof authVerifyEmail>>, TError,AuthVerifyEmailMutationVariables, TContext> => {

const mutationKey = getAuthVerifyEmailMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof authVerifyEmail>>, AuthVerifyEmailMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  authVerifyEmail(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AuthVerifyEmailMutationResult = NonNullable<Awaited<ReturnType<typeof authVerifyEmail>>>
    export type AuthVerifyEmailMutationBody = VerifyEmailRequest
    export type AuthVerifyEmailMutationError = ErrorType<ProblemDetails>
    export type AuthVerifyEmailMutationVariables = {data: VerifyEmailRequest}

    /** @summary Confirma o e-mail com o token recebido */
export const useAuthVerifyEmail = <TError = ErrorType<ProblemDetails>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authVerifyEmail>>, TError,AuthVerifyEmailMutationVariables, TContext>, request?: SecondParameter<typeof request>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof authVerifyEmail>>,
        TError,
        AuthVerifyEmailMutationVariables,
        TContext
      > => {
      return useMutation(getAuthVerifyEmailMutationOptions(options), queryClient);
    }
