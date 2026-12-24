import { LEGAL_OWNER, MIN_AGE } from '../constants/legal.constants';
import type { LegalDocumentContent, StorageItem } from '../types/legal.types';

const { name, email, hosting } = LEGAL_OWNER;

// Textos visibles del módulo legal (AGENTS.md §4). Describen lo que hacen de verdad la API y el front (spec 008
// CE-02): si cambia un dato tratado, una cookie o un proveedor, hay que cambiarlo aquí
const TERMS: LegalDocumentContent = {
  title: 'Condiciones de uso',
  sections: [
    {
      heading: 'Qué es Kompitu',
      paragraphs: [
        `Kompitu es un proyecto personal de portfolio de ${name}: una aplicación gratuita para organizar tus tareas diarias, recibir avisos de las pendientes, seguir tus rachas y trabajar con sesiones pomodoro. No tiene ánimo de lucro, no muestra anuncios y no cobra nada.`,
        'Al crear una cuenta aceptas estas condiciones.',
      ],
    },
    {
      heading: 'Un proyecto de demostración',
      paragraphs: [
        'Kompitu puede cambiar, dejar de funcionar durante un tiempo, perder datos o cerrarse en cualquier momento, con o sin aviso. Se ofrece tal cual, sin garantía de continuidad ni de disponibilidad, así que no guardes en Kompitu nada que no quieras perder.',
      ],
    },
    {
      heading: 'Tu cuenta',
      paragraphs: [
        `Para crear una cuenta debes tener al menos ${String(MIN_AGE)} años y usar un email que sea tuyo, porque tendrás que verificarlo.`,
        'Guarda tu contraseña en secreto: lo que se haga con tu cuenta es responsabilidad tuya.',
      ],
    },
    {
      heading: 'Uso aceptable',
      paragraphs: [
        'No está permitido crear cuentas de forma automatizada, intentar entrar en cuentas ajenas o en partes del servicio que no son públicas, sobrecargar el servicio o interferir en su funcionamiento, ni usarlo para algo ilegal.',
      ],
    },
    {
      heading: 'Tu contenido',
      paragraphs: [
        'Las tareas y todo lo que escribes en Kompitu son tuyos. Solo se usan para mostrártelos y para que la aplicación funcione.',
      ],
    },
    {
      heading: 'Darte de baja',
      paragraphs: [
        'Puedes borrar tu cuenta cuando quieras desde «Cuenta», en «Borrar cuenta». Se eliminan para siempre tu cuenta y todos sus datos.',
      ],
    },
    {
      heading: 'Suspensión',
      paragraphs: ['Una cuenta que incumpla el uso aceptable puede suspenderse o borrarse.'],
    },
    {
      heading: 'Cambios en estas condiciones',
      paragraphs: [
        'Si estas condiciones cambian, la nueva versión se publica en esta página con su fecha. Si no estás de acuerdo con ella, puedes borrar tu cuenta.',
      ],
    },
    {
      heading: 'Ley aplicable',
      paragraphs: [
        'Estas condiciones se rigen por la ley española. Si usas Kompitu como consumidor y vives en otro país, conservas los derechos que te reconozca la ley de tu país y que no se puedan renunciar.',
      ],
    },
  ],
};

const PRIVACY: LegalDocumentContent = {
  title: 'Política de privacidad',
  sections: [
    {
      heading: 'Quién es el responsable',
      paragraphs: [
        `El responsable de tus datos es ${name}, autor de Kompitu, un proyecto personal de portfolio con sede en España. Para cualquier pregunta sobre tus datos, escribe a ${email}.`,
      ],
    },
    {
      heading: 'Qué datos tratamos',
      paragraphs: [
        'Los de tu cuenta: email, contraseña, el nombre visible si lo indicas y la fecha de alta. La contraseña nunca se guarda tal cual, solo un resumen cifrado (hash) que no permite recuperarla.',
        'Lo que creas en Kompitu: tareas, avisos, sesiones pomodoro, rachas y logros.',
        'Los datos técnicos necesarios para la seguridad: las cookies de sesión y las señales que Cloudflare Turnstile analiza para comprobar que eres una persona, como tu dirección IP y tu navegador.',
      ],
    },
    {
      heading: 'Para qué y con qué base',
      paragraphs: [
        'Para darte el servicio de tu cuenta, guardar tu contenido y enviarte los emails de la cuenta: verificar tu email, recuperar tu contraseña y confirmar tu baja. La base es la ejecución del contrato que aceptas al registrarte (RGPD, art. 6.1.b).',
        'Para proteger Kompitu frente a bots y abusos, con Cloudflare Turnstile y el bloqueo temporal tras varios intentos fallidos de inicio de sesión. La base es el interés legítimo en mantener el servicio seguro (RGPD, art. 6.1.f).',
        'No vendemos tus datos, no hacemos perfiles y no mostramos publicidad.',
      ],
    },
    {
      heading: 'Cuánto tiempo los guardamos',
      paragraphs: [
        'Mientras tengas cuenta. Al borrarla se eliminan tu cuenta y todos sus datos de forma inmediata y definitiva.',
        'Las sesiones caducan solas: a los 7 días sin uso y, como mucho, 30 días después de iniciar sesión.',
      ],
    },
    {
      heading: 'Quién más trata tus datos',
      paragraphs: [
        `Solo los proveedores que Kompitu necesita para funcionar, como encargados del tratamiento: Cloudflare, que comprueba con Turnstile que no eres un bot; Resend, que envía los emails de la cuenta, y ${hosting}, que aloja el servidor y la base de datos.`,
        'Cloudflare y Resend pueden tratar datos en Estados Unidos. Cloudflare lo hace bajo el Marco de Privacidad de Datos UE-EE. UU. y, si dejara de aplicarse, con cláusulas contractuales tipo de la Comisión Europea. Resend, con las garantías que exige el RGPD para estas transferencias.',
        'Cloudflare usa además las señales de Turnstile para mejorar su detección de bots, como responsable de ese uso, según su propia política de privacidad.',
      ],
    },
    {
      heading: 'Tus derechos',
      paragraphs: [
        `Puedes acceder a tus datos, rectificarlos, suprimirlos, oponerte a su tratamiento, limitarlo y pedir su portabilidad escribiendo a ${email}. Tu nombre visible lo cambias y tu cuenta la borras directamente desde «Cuenta».`,
        'Si crees que no se han respetado tus derechos, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es) o ante la autoridad de protección de datos de tu país.',
      ],
    },
    {
      heading: 'Menores',
      paragraphs: [`Kompitu no es para menores de ${String(MIN_AGE)} años. Si tienes menos, no crees una cuenta.`],
    },
    {
      heading: 'Seguridad',
      paragraphs: [
        'La conexión va cifrada (HTTPS), la sesión viaja en cookies que el código de la página no puede leer y la contraseña se guarda como hash.',
      ],
    },
    {
      heading: 'Cambios en esta política',
      paragraphs: ['Si esta política cambia, la nueva versión se publica en esta página con su fecha.'],
    },
  ],
};

const ABOUT: LegalDocumentContent = {
  title: 'Sobre Kompitu y cookies',
  sections: [
    {
      heading: 'Qué es Kompitu',
      paragraphs: [
        `Kompitu es un proyecto personal de portfolio creado por ${name} para mostrar su trabajo como desarrollador. Es gratuito, no tiene ánimo de lucro, no muestra anuncios y no cobra nada.`,
        `Contacto: ${email}.`,
      ],
    },
    {
      heading: 'Propiedad intelectual',
      paragraphs: [
        'El diseño, el código y los textos de Kompitu son de su autor. Lo que escribes en Kompitu es tuyo, como dicen las Condiciones de uso.',
      ],
    },
    {
      heading: 'Cookies y almacenamiento',
      paragraphs: [
        'Kompitu solo usa cookies técnicas y de seguridad, necesarias para que tu cuenta funcione y para protegerla. Por eso no te pide consentimiento (LSSI, art. 22.2).',
        'No hay cookies de analítica, de publicidad ni de seguimiento, y la propia aplicación no guarda nada en el almacenamiento de tu navegador.',
      ],
    },
  ],
};

// Comprobado en el navegador el 2026-12-24 (plan 008, D-7): Turnstile no pone cookies, solo cf.turnstile.u
const STORAGE: readonly StorageItem[] = [
  {
    name: 'access_token',
    owner: 'Kompitu (cookie)',
    purpose: 'Mantener tu sesión iniciada. Solo la lee el servidor.',
    duration: '15 minutos; se renueva mientras usas Kompitu.',
  },
  {
    name: 'refresh_token',
    owner: 'Kompitu (cookie)',
    purpose: 'Renovar tu sesión sin volver a escribir la contraseña.',
    duration: '7 días sin uso y, como mucho, 30 días desde que inicias sesión.',
  },
  {
    name: 'cf.turnstile.u',
    owner: 'Cloudflare (almacenamiento local de challenges.cloudflare.com)',
    purpose: 'Comprobar que eres una persona en las pantallas de acceso.',
    duration: 'La decide Cloudflare.',
  },
];

export const LEGAL_TEXTS = {
  terms: TERMS,
  privacy: PRIVACY,
  about: ABOUT,
  storage: {
    heading: 'Qué se guarda en tu navegador',
    items: STORAGE,
    owner: 'Quién',
    purpose: 'Para qué',
    duration: 'Duración',
  },
  updatedAt: 'Última actualización:',
  links: {
    label: 'Páginas legales',
    terms: 'Condiciones de uso',
    privacy: 'Política de privacidad',
    about: 'Sobre Kompitu y cookies',
    back: 'Volver a Kompitu',
  },
};
