import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

// Token de un enlace del email: va en el fragmento (#token=…) para que el navegador no lo envíe al servidor del
// front (API-006 RF-32). Vacío o ausente → null
function parseLinkToken(hash: string): string | null {
  const token = new URLSearchParams(hash.replace(/^#/, '')).get('token')?.trim();
  return token === undefined || token === '' ? null : token;
}

// Lee el token una sola vez y quita el fragmento de la barra de direcciones sin añadir una entrada al historial. El
// token solo vive en memoria mientras la página está abierta (spec 006 RF-01, RF-12, RNF-01; plan 006, D-1)
export function useLinkToken(): string | null {
  const location = useLocation();
  const { hash, pathname, search } = location;
  // React Router tipa el estado como any; se conserva tal cual al quitar el fragmento
  const state: unknown = location.state;
  const navigate = useNavigate();
  const [token] = useState(() => parseLinkToken(hash));

  useEffect(() => {
    if (hash === '') return;
    // navigate devuelve void o una promesa según el router: se envuelve para descartar siempre una promesa (S3735)
    void (async () => {
      await navigate({ pathname, search }, { replace: true, state });
    })();
  }, [hash, navigate, pathname, search, state]);

  return token;
}
