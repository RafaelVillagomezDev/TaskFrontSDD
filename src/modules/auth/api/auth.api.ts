import type { FetchArgs } from '@reduxjs/toolkit/query';
import { z } from 'zod';

import { baseApi } from '@shared/api/base.api';
import { validatedResult, type ApiResult, type BoundBaseQuery } from '@shared/api/validated-result.util';
import { sessionSchema, userSchema, type Session, type User } from '../schemas/user.schema';
import { sessionCheckFailed, sessionStarted } from '../store/auth.slice';
import type {
  LoginRequest,
  RegisterRequest,
  RequestLinkRequest,
  ResetPasswordRequest,
  VerifyEmailRequest,
} from '../types/auth-request.types';

const csrfSchema = z.object({ csrfToken: z.string() });

// Registro e inicio de sesión llevan el token CSRF previo a la sesión: se pide justo antes (API-002 RF-22, RF-23)
async function withPreSessionCsrf<T>(
  baseQuery: BoundBaseQuery,
  request: FetchArgs,
  dataSchema: z.ZodType<T>,
): Promise<ApiResult<T>> {
  const csrf = validatedResult(await baseQuery('/auth/csrf'), csrfSchema);
  if (csrf.error !== undefined) return csrf;
  const headers = { 'X-CSRF-Token': csrf.data.csrfToken };
  return validatedResult(await baseQuery({ ...request, method: 'POST', headers }), dataSchema);
}

// Endpoints de auth sobre la API base única (plan D-2); cada respuesta se valida con Zod (D-5). Registro e inicio
// de sesión llevan el token de Turnstile en el cuerpo (spec 005 RF-07)
export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    register: build.mutation<User, RegisterRequest>({
      queryFn: (body, _api, _extra, baseQuery) =>
        withPreSessionCsrf(baseQuery, { url: '/auth/register', body }, userSchema),
    }),
    login: build.mutation<Session, LoginRequest>({
      queryFn: async (body, { dispatch }, _extra, baseQuery) => {
        const result = await withPreSessionCsrf(baseQuery, { url: '/auth/login', body }, sessionSchema);
        // El token CSRF de la sesión queda solo en memoria (RNF-06)
        if (result.error === undefined) dispatch(sessionStarted(result.data));
        return result;
      },
    }),
    // Enlaces del email (spec 006 RF-03, RF-08, RF-13): rutas públicas con el token CSRF previo a la sesión
    verifyEmail: build.mutation<null, VerifyEmailRequest>({
      queryFn: (body, _api, _extra, baseQuery) =>
        withPreSessionCsrf(baseQuery, { url: '/auth/verify-email', body }, z.null()),
    }),
    resendVerification: build.mutation<null, RequestLinkRequest>({
      queryFn: (body, _api, _extra, baseQuery) =>
        withPreSessionCsrf(baseQuery, { url: '/auth/resend-verification', body }, z.null()),
    }),
    forgotPassword: build.mutation<null, RequestLinkRequest>({
      queryFn: (body, _api, _extra, baseQuery) =>
        withPreSessionCsrf(baseQuery, { url: '/auth/forgot-password', body }, z.null()),
    }),
    resetPassword: build.mutation<null, ResetPasswordRequest>({
      queryFn: (body, _api, _extra, baseQuery) =>
        withPreSessionCsrf(baseQuery, { url: '/auth/reset-password', body }, z.null()),
    }),
    logout: build.mutation<null, undefined>({
      queryFn: async (_arg, _api, _extra, baseQuery) =>
        validatedResult(await baseQuery({ url: '/auth/logout', method: 'POST' }), z.null()),
    }),
    // Comprobación de la sesión al arrancar (plan §5.1, D-1): recupera el usuario y el token CSRF tras recargar
    // 401 o respuesta fuera de contrato: sin sesión que recuperar, se pide iniciarla (RF-08)
    me: build.query<Session, undefined>({
      queryFn: async (_arg, { dispatch }, _extra, baseQuery) => {
        const result = validatedResult(await baseQuery('/me'), sessionSchema);
        dispatch(result.error === undefined ? sessionStarted(result.data) : sessionCheckFailed());
        return result;
      },
      providesTags: ['Me'],
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useLogoutMutation,
  useMeQuery,
  useVerifyEmailMutation,
  useResendVerificationMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
} = authApi;
