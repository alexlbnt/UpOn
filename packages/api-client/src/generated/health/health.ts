/**
 * @generated pelo Orval a partir de docs/api/openapi.json.
 * Não edite: rode `pnpm api:generate` na raiz.
 */
import {
  useQuery
} from '@tanstack/react-query';
import type {
  DataTag,
  DefinedInitialDataOptions,
  DefinedUseQueryResult,
  QueryClient,
  QueryFunction,
  QueryKey,
  UndefinedInitialDataOptions,
  UseQueryOptions,
  UseQueryResult
} from '@tanstack/react-query';

import type {
  HealthResponse
} from '../model/healthResponse.js';

import type {
  ProblemDetails
} from '../model/problemDetails.js';

import { request } from '../../http/request.js';
import type { ErrorType } from '../../http/request.js';


type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];



const withQueryKey = <T extends object, K>(query: T, queryKey: K): T & { queryKey: K } => {
  const result = { queryKey } as T & { queryKey: K };
  for (const key of Object.keys(query)) {
    // The explicit queryKey always wins, matching the previous
    // `{ ...query, queryKey }` spread where it was set last.
    if (key === 'queryKey') continue;
    Object.defineProperty(result, key, {
      enumerable: true,
      configurable: true,
      get: () => (query as Record<string, unknown>)[key],
    });
  }
  return result;
};

export const getHealthLiveUrl = () => {




  return `/v1/health/live`
}

/**
 * @summary O processo está de pé (não verifica dependências)
 */
export const healthLive = async ( options?: Parameters<typeof request>[1]): Promise<HealthResponse> => {

  return request<HealthResponse>(getHealthLiveUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getHealthLiveQueryKey = () => {
    const queryKey = [
    `/v1/health/live`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof healthLive>>, ErrorType<ProblemDetails>>;
    }


export const getHealthLiveQueryOptions = <TData = Awaited<ReturnType<typeof healthLive>>, TError = ErrorType<ProblemDetails>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof healthLive>>, TError, TData>>, request?: SecondParameter<typeof request>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getHealthLiveQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof healthLive>>> = ({ signal }) => healthLive({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof healthLive>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof healthLive>>, TError> }
}

export type HealthLiveQueryResult = NonNullable<Awaited<ReturnType<typeof healthLive>>>
export type HealthLiveQueryError = ErrorType<ProblemDetails>


/** @summary O processo está de pé (não verifica dependências) */
export function useHealthLive<TData = Awaited<ReturnType<typeof healthLive>>, TError = ErrorType<ProblemDetails>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof healthLive>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof healthLive>>,
          TError,
          Awaited<ReturnType<typeof healthLive>>
        > , 'initialData'
      >, request?: SecondParameter<typeof request>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof healthLive>>, TError> }
/** @summary O processo está de pé (não verifica dependências) */
export function useHealthLive<TData = Awaited<ReturnType<typeof healthLive>>, TError = ErrorType<ProblemDetails>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof healthLive>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof healthLive>>,
          TError,
          Awaited<ReturnType<typeof healthLive>>
        > , 'initialData'
      >, request?: SecondParameter<typeof request>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof healthLive>>, TError> }
/** @summary O processo está de pé (não verifica dependências) */
export function useHealthLive<TData = Awaited<ReturnType<typeof healthLive>>, TError = ErrorType<ProblemDetails>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof healthLive>>, TError, TData>>, request?: SecondParameter<typeof request>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof healthLive>>, TError> }
/** @summary O processo está de pé (não verifica dependências) */
export function useHealthLive<TData = Awaited<ReturnType<typeof healthLive>>, TError = ErrorType<ProblemDetails>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof healthLive>>, TError, TData>>, request?: SecondParameter<typeof request>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof healthLive>>, TError> } {

  const queryOptions = getHealthLiveQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof healthLive>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getHealthReadyUrl = () => {




  return `/v1/health/ready`
}

/**
 * @summary A API e suas dependências podem receber tráfego
 */
export const healthReady = async ( options?: Parameters<typeof request>[1]): Promise<HealthResponse> => {

  return request<HealthResponse>(getHealthReadyUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getHealthReadyQueryKey = () => {
    const queryKey = [
    `/v1/health/ready`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof healthReady>>, ErrorType<HealthResponse | ProblemDetails>>;
    }


export const getHealthReadyQueryOptions = <TData = Awaited<ReturnType<typeof healthReady>>, TError = ErrorType<HealthResponse | ProblemDetails>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof healthReady>>, TError, TData>>, request?: SecondParameter<typeof request>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getHealthReadyQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof healthReady>>> = ({ signal }) => healthReady({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof healthReady>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof healthReady>>, TError> }
}

export type HealthReadyQueryResult = NonNullable<Awaited<ReturnType<typeof healthReady>>>
export type HealthReadyQueryError = ErrorType<HealthResponse | ProblemDetails>


/** @summary A API e suas dependências podem receber tráfego */
export function useHealthReady<TData = Awaited<ReturnType<typeof healthReady>>, TError = ErrorType<HealthResponse | ProblemDetails>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof healthReady>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof healthReady>>,
          TError,
          Awaited<ReturnType<typeof healthReady>>
        > , 'initialData'
      >, request?: SecondParameter<typeof request>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof healthReady>>, TError> }
/** @summary A API e suas dependências podem receber tráfego */
export function useHealthReady<TData = Awaited<ReturnType<typeof healthReady>>, TError = ErrorType<HealthResponse | ProblemDetails>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof healthReady>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof healthReady>>,
          TError,
          Awaited<ReturnType<typeof healthReady>>
        > , 'initialData'
      >, request?: SecondParameter<typeof request>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof healthReady>>, TError> }
/** @summary A API e suas dependências podem receber tráfego */
export function useHealthReady<TData = Awaited<ReturnType<typeof healthReady>>, TError = ErrorType<HealthResponse | ProblemDetails>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof healthReady>>, TError, TData>>, request?: SecondParameter<typeof request>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof healthReady>>, TError> }
/** @summary A API e suas dependências podem receber tráfego */
export function useHealthReady<TData = Awaited<ReturnType<typeof healthReady>>, TError = ErrorType<HealthResponse | ProblemDetails>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof healthReady>>, TError, TData>>, request?: SecondParameter<typeof request>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof healthReady>>, TError> } {

  const queryOptions = getHealthReadyQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof healthReady>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






