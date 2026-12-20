import type { AuthState, AuthStatus } from './auth.slice';
import type { LoginStateNotice } from '../hooks/login-notice.util';
import type { User } from '../schemas/user.schema';

// Los selectores solo necesitan la parte auth del estado: no dependen del store completo
interface StateWithAuth {
  auth: AuthState;
}

export const selectAuthStatus = (state: StateWithAuth): AuthStatus => state.auth.status;

export const selectCurrentUser = (state: StateWithAuth): User | null => state.auth.user;

export const selectCsrfToken = (state: StateWithAuth): string | null => state.auth.csrfToken;

// La sesión terminó porque no se pudo renovar: el inicio de sesión lo avisa (RF-07)
export const selectSessionExpired = (state: StateWithAuth): boolean => state.auth.expired;

// El usuario cerró la sesión: no hay pantalla a la que volver tras entrar
export const selectSignedOut = (state: StateWithAuth): boolean => state.auth.signedOut;

// Aviso con el que la ruta privada lleva a /login tras cerrarse la sesión (spec 006 RF-14, RF-20). Devuelve el
// valor, no un objeto nuevo, para no repintar en cada cambio del store
export const selectSignedOutNotice = (state: StateWithAuth): LoginStateNotice | null => state.auth.signedOutNotice;

export const selectIsAuthenticated = (state: StateWithAuth): boolean => state.auth.status === 'authenticated';

// Nombre visible en la navegación: el nombre o, si no tiene, el email (RF-50)
export const selectUserDisplayName = (state: StateWithAuth): string | null =>
  state.auth.user === null ? null : (state.auth.user.name ?? state.auth.user.email);
