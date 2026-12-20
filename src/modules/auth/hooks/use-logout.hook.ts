import { useCallback } from 'react';

import { useLogoutMutation } from '../api/auth.api';
import { useEndLocalSession } from './use-end-local-session.hook';

// Cerrar sesión (plan §5.1): avisa a la API, vacía la sesión y va al inicio de sesión reemplazando la entrada actual,
// para que «atrás» no vuelva a la pantalla privada. Aunque la API falle, la sesión local se cierra: el usuario ha
// pedido salir. La caché la borra el listener de fin de sesión (spec 004 RF-01) y las demás pestañas se enteran por el
// canal de sesión (spec 004 RF-04), con el mismo cierre local que el cambio de contraseña (useEndLocalSession)
export function useLogout(): { logout: () => void; isLoggingOut: boolean } {
  const endLocalSession = useEndLocalSession();
  const [logoutRequest, { isLoading }] = useLogoutMutation();

  const logout = useCallback(() => {
    void (async () => {
      await logoutRequest(undefined);
      await endLocalSession();
    })();
  }, [endLocalSession, logoutRequest]);

  return { logout, isLoggingOut: isLoading };
}
