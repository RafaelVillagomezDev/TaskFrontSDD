import type { Page } from '@playwright/test';

import { uniqueAccount } from '../fixtures/api-client';
import { expect, test } from '../fixtures/auth.fixture';
import { test as sessionTest } from '../fixtures/session.fixture';
import { expectResponsive } from '../fixtures/responsive.fixture';
import { LoginPage } from '../pages/login.po';
import { RegisterPage } from '../pages/register.po';
import { RequestLinkPage } from '../pages/request-link.po';

// Los dos formularios para pedir otro enlace comparten comportamiento (plan 006, D-3). Se usa un email sin cuenta:
// la API responde igual (API-006 RF-11) y no envía ningún email real
const PAGES = [
  {
    path: '/resend-verification',
    title: 'Reenviar email de verificación',
    route: '/auth/resend-verification',
    sent: 'Si el email pertenece a una cuenta pendiente de verificar, recibirás un enlace en unos minutos. El enlace caduca en 10 minutos.',
  },
  {
    path: '/forgot-password',
    title: 'Recuperar contraseña',
    route: '/auth/forgot-password',
    sent: 'Si el email pertenece a una cuenta, recibirás un enlace para restablecer la contraseña en unos minutos. El enlace caduca en 10 minutos.',
  },
] as const;

const DOMAIN_LABEL_LENGTH = 60;

function emailOfLength(length: number): string {
  const local = 'a'.repeat(10);
  let remaining = length - local.length - '@.com'.length;
  const labels: string[] = [];
  while (remaining > DOMAIN_LABEL_LENGTH + 1) {
    labels.push('b'.repeat(DOMAIN_LABEL_LENGTH));
    remaining -= DOMAIN_LABEL_LENGTH + 1;
  }
  labels.push('b'.repeat(remaining));
  return `${local}@${labels.join('.')}.com`;
}

function trackRequests(page: Page, route: string): string[] {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === route) requests.push(request.method());
  });
  return requests;
}

const unknownEmail = () => `e2e-sin-cuenta-${crypto.randomUUID()}@example.com`;

for (const { path, title, route, sent } of PAGES) {
  test.describe(`spec 006: ${path}`, () => {
    test('RF-07 a RF-09: un email válido muestra el mensaje que no revela si hay cuenta', async ({ page }, testInfo) => {
      const form = new RequestLinkPage(page, path, title);
      await form.goto();
      await expectResponsive(page, testInfo);
      const requests = trackRequests(page, route);
      await form.email.fill(unknownEmail());
      await form.submit.click();
      await expect(form.sent).toHaveText(sent);
      await expect(form.email).toHaveCount(0);
      expect(requests).toEqual(['POST']);
      await expectResponsive(page, testInfo);
    });

    const cases = [
      { value: '', message: 'Escribe tu email.' },
      { value: '   ', message: 'Escribe tu email.' },
      { value: 'ana@', message: 'Escribe un email válido, como ana@ejemplo.com.' },
      { value: emailOfLength(255), message: 'El email no puede tener más de 254 caracteres.' },
    ];
    for (const { value, message } of cases) {
      test(`RF-22: email con ${String(value.length)} caracteres → «${message}» sin llamar a la API`, async ({
        page,
      }) => {
        const form = new RequestLinkPage(page, path, title);
        await form.goto();
        const requests = trackRequests(page, route);
        await form.email.fill(value);
        await form.submit.click();
        await expect(form.email).toHaveAccessibleDescription(message);
        await expect(form.email).toHaveAttribute('aria-invalid', 'true');
        expect(requests).toEqual([]);
      });
    }

    test('RF-22: un email de 254 caracteres se acepta', async ({ page }) => {
      const form = new RequestLinkPage(page, path, title);
      await form.goto();
      await form.email.fill(emailOfLength(254));
      await form.submit.click();
      await expect(form.sent).toHaveText(sent);
    });

    test('solo con teclado: escribir y enviar con Enter', async ({ page }) => {
      const form = new RequestLinkPage(page, path, title);
      await form.goto();
      await form.email.focus();
      await page.keyboard.type(unknownEmail());
      await page.keyboard.press('Enter');
      await expect(form.sent).toHaveText(sent);
    });

    test('«Volver a iniciar sesión» lleva al inicio de sesión', async ({ page }) => {
      const form = new RequestLinkPage(page, path, title);
      await form.goto();
      await form.backToLogin.click();
      await expect(new LoginPage(page).heading).toBeVisible();
    });
  });

  sessionTest(`RF-11 (006): ${path} con la sesión abierta lleva al tablero`, async ({ signedInPage }) => {
    await signedInPage.goto(path);
    await expect(signedInPage.getByRole('heading', { level: 1, name: 'Tablero' })).toBeVisible();
  });
}

test.describe('spec 006: accesos desde el inicio de sesión', () => {
  test('RF-16, RF-10: «¿Olvidaste tu contraseña?» lleva a /forgot-password con el email escrito', async ({
    page,
  }, testInfo) => {
    const login = new LoginPage(page);
    await login.goto();
    await expectResponsive(page, testInfo, [login.password]);
    await login.email.fill('ana@example.com');
    await login.forgotPassword.click();
    const form = new RequestLinkPage(page, '/forgot-password', 'Recuperar contraseña');
    await expect(form.heading).toBeVisible();
    await expect(page).toHaveURL('/forgot-password');
    await expect(form.email).toHaveValue('ana@example.com');
  });

  test('RF-21, RF-10: el aviso del registro lleva a /resend-verification con el email escrito', async ({
    page,
    accountsToDelete,
  }) => {
    const account = uniqueAccount();
    accountsToDelete.push(account);
    const register = new RegisterPage(page);
    await register.goto();
    await register.email.fill(account.email);
    await register.password.fill(account.password);
    await register.submit.click();
    const login = new LoginPage(page);
    await expect(login.heading).toBeVisible();
    await login.requestAnother.click();
    const form = new RequestLinkPage(page, '/resend-verification', 'Reenviar email de verificación');
    await expect(form.heading).toBeVisible();
    await expect(form.email).toHaveValue(account.email);
  });
});
