// Datos del responsable de Kompitu y fecha de las páginas legales: un único sitio para rellenarlos (spec 008 RF-09,
// S-04). Un dato que falta lleva un marcador visible y no se despliega a producción hasta rellenarlo (S-02)
export const LEGAL_OWNER = {
  name: 'Yandry',
  email: 'rafaelvillagomez.dev@gmail.com',
  // Basta con la categoría del destinatario (RGPD, art. 13.1.e): el servidor está en la UE, sin transferencia
  hosting: 'un proveedor de alojamiento en Francia (Unión Europea)',
};

export const LEGAL_UPDATED_AT = { iso: '2026-12-24', label: '24 de diciembre de 2026' };

// Edad mínima para crear una cuenta (LOPDGDD, art. 7)
export const MIN_AGE = 14;
