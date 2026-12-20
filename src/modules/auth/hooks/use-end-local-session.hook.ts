import { useCallback } from 'react';
import { useNavigate } from 'react-router';

import { ROUTES } from '@shared/router/routes.constants';
import { announceSessionEnd } from '@shared/session/session-channel.util';
import { useAppDispatch } from '@shared/store/hooks';
import { sessionEnded } from '../store/auth.slice';
import type { LoginState, LoginStateNotice } from './login-notice.util';

// Cierra la sesión en este navegador sin llamar a la API: vacía la sesión (la caché la borra el listener de fin de
// sesión, spec 004 RF-01), avisa a las demás pestañas (004 RF-04) y va al inicio de sesión reemplazando la entrada,
// con el aviso indicado. Lo usan el cierre de sesión y, cuando la API ya ha cerrado todas las sesiones de la cuenta,
// el restablecimiento y el cambio de contraseña (spec 006 RF-14, RF-20; plan 006, D-4)
export function useEndLocalSession(): (notice?: LoginStateNotice) => Promise<void> {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  return useCallback(
    async (notice?: LoginStateNotice) => {
      // La ruta privada también redirige al vaciarse la sesión: lleva el mismo aviso para no perderlo
      dispatch(sessionEnded(notice));
      announceSessionEnd('signedOut');
      const state: LoginState | null = notice === undefined ? null : { notice };
      await navigate(ROUTES.login, { replace: true, state });
    },
    [dispatch, navigate],
  );
}
