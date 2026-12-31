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
  MeResponse
} from '../model/meResponse.js';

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

export const getMeGetUrl = () => {




  return `/v1/me`
}

/**
 * @summary Conta logada e seus vínculos de lojista
 */
export const meGet = async ( options?: Parameters<typeof request>[1]): Promise<MeResponse> => {

  return request<MeResponse>(getMeGetUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getMeGetQueryKey = () => {
    const queryKey = [
    `/v1/me`
    ] as const;
    return queryKey as DataTag<typeof queryKey, Awaited<ReturnType<typeof meGet>>, ErrorType<ProblemDetails>>;
    }


export const getMeGetQueryOptions = <TData = Awaited<ReturnType<typeof meGet>>, TError = ErrorType<ProblemDetails>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof meGet>>, TError, TData>>, request?: SecondParameter<typeof request>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getMeGetQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof meGet>>> = ({ signal }) => meGet({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof meGet>>, TError, TData> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof meGet>>, TError> }
}

export type MeGetQueryResult = NonNullable<Awaited<ReturnType<typeof meGet>>>
export type MeGetQueryError = ErrorType<ProblemDetails>


/** @summary Conta logada e seus vínculos de lojista */
export function useMeGet<TData = Awaited<ReturnType<typeof meGet>>, TError = ErrorType<ProblemDetails>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof meGet>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof meGet>>,
          TError,
          Awaited<ReturnType<typeof meGet>>
        > , 'initialData'
      >, request?: SecondParameter<typeof request>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof meGet>>, TError> }
/** @summary Conta logada e seus vínculos de lojista */
export function useMeGet<TData = Awaited<ReturnType<typeof meGet>>, TError = ErrorType<ProblemDetails>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof meGet>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof meGet>>,
          TError,
          Awaited<ReturnType<typeof meGet>>
        > , 'initialData'
      >, request?: SecondParameter<typeof request>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof meGet>>, TError> }
/** @summary Conta logada e seus vínculos de lojista */
export function useMeGet<TData = Awaited<ReturnType<typeof meGet>>, TError = ErrorType<ProblemDetails>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof meGet>>, TError, TData>>, request?: SecondParameter<typeof request>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof meGet>>, TError> }
/** @summary Conta logada e seus vínculos de lojista */
export function useMeGet<TData = Awaited<ReturnType<typeof meGet>>, TError = ErrorType<ProblemDetails>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof meGet>>, TError, TData>>, request?: SecondParameter<typeof request>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof meGet>>, TError> } {

  const queryOptions = getMeGetQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, Awaited<ReturnType<typeof meGet>>, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






