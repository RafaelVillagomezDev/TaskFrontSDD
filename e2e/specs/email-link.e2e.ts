import type { Page } from '@playwright/test';

import { expect, test } from '../fixtures/auth.fixture';
import { test as sessionTest } from '../fixtures/session.fixture';
import { expectResponsive } from '../fixtures/responsive.fixture';
import { EmailLinkPage } from '../pages/email-link.po';
import { RequestLinkPage } from '../pages/request-link.po';

// Páginas de los enlaces del email contra la API real. La API de desarrollo verifica las cuentas sola y nadie lee
// los emails, así que aquí solo hay tokens inventados; el enlace válido se prueba con Jest y en la guía manual
// (spec 006, S-03; plan 006, D-7)
const FAKE_TOKEN = 'token-inventado-e2e';
const NEW_PASSWORD = 'una frase nueva bastante larga';

function trackRequests(page: Page, route: string): string[] {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === route) requests.push(request.method());
  });
  return requests;
}

test.describe('spec 006: /verify-email', () => {
  test('RF-01, RF-02, RNF-01: quita el token de la URL y no envía nada hasta pulsar', async ({ page }, testInfo) => {
    const link = new EmailLinkPage(page);
    const requests = trackRequests(page, '/auth/verify-email');
    await link.open(`/verify-email#token=${FAKE_TOKEN}`);
    await expect(link.verify).toBeVisible();
    await expect(page).toHaveURL('/verify-email');
    expect(new URL(page.url()).hash).toBe('');
    await expectResponsive(page, testInfo);
    expect(requests).toEqual([]);
  });

  test('RF-03, RF-05: con un token inventado, al pulsar muestra el enlace no válido y lleva a pedir otro', async ({
    page,
  }, testInfo) => {
    const link = new EmailLinkPage(page);
    await link.open(`/verify-email#token=${FAKE_TOKEN}`);
    const requests = trackRequests(page, '/auth/verify-email');
    await link.verify.click();
    await expect(link.invalid).toBeVisible();
    await expect(link.verify).toHaveCount(0);
    expect(requests).toEqual(['POST']);
    await expectResponsive(page, testInfo);
    await link.requestAnother.click();
    await expect(new RequestLinkPage(page, '/resend-verification', 'Reenviar email de verificación').heading).toBeVisible();
  });

  test('RF-06: sin token muestra directamente el enlace no válido', async ({ page }) => {
    const link = new EmailLinkPage(page);
    await link.open('/verify-email');
    await expect(link.verifyHeading).toBeVisible();
    await expect(link.invalid).toBeVisible();
    await expect(link.verify).toHaveCount(0);
  });

  test('solo con teclado: verificar con Tab y Enter', async ({ page }) => {
    const link = new EmailLinkPage(page);
    await link.open(`/verify-email#token=${FAKE_TOKEN}`);
    await link.verifyHeading.waitFor();
    await link.verify.focus();
    await page.keyboard.press('Enter');
    await expect(link.invalid).toBeVisible();
  });
});

test.describe('spec 006: /reset-password', () => {
  test('RF-12, RF-13, RF-15: con un token inventado y una contraseña válida muestra el enlace no válido', async ({
    page,
  }, testInfo) => {
    const link = new EmailLinkPage(page);
    await link.open(`/reset-password#token=${FAKE_TOKEN}`);
    await expect(link.resetHeading).toBeVisible();
    await expect(page).toHaveURL('/reset-password');
    await expectResponsive(page, testInfo, [link.newPassword]);
    await link.newPassword.fill(NEW_PASSWORD);
    await link.save.click();
    await expect(link.invalid).toBeVisible();
    await expect(link.newPassword).toHaveCount(0);
    await expect(link.requestAnother).toHaveAttribute('href', '/forgot-password');
    await expectResponsive(page, testInfo);
  });

  test('RF-12: sin token muestra el enlace no válido, sin el formulario', async ({ page }) => {
    const link = new EmailLinkPage(page);
    await link.open('/reset-password');
    await expect(link.invalid).toBeVisible();
    await expect(link.newPassword).toHaveCount(0);
  });

  const cases = [
    { value: '', message: 'Escribe tu contraseña.' },
    { value: 'a'.repeat(11), message: 'La contraseña debe tener al menos 12 caracteres.' },
    { value: 'a'.repeat(129), message: 'La contraseña no puede tener más de 128 caracteres.' },
  ];
  for (const { value, message } of cases) {
    test(`RF-22: contraseña de ${String(value.length)} caracteres → «${message}» sin llamar a la API`, async ({
      page,
    }) => {
      const link = new EmailLinkPage(page);
      await link.open(`/reset-password#token=${FAKE_TOKEN}`);
      const requests = trackRequests(page, '/auth/reset-password');
      await link.newPassword.fill(value);
      await link.save.click();
      await expect(link.newPassword).toHaveAccessibleDescription(new RegExp(message.replace('.', '\\.')));
      await expect(link.newPassword).toHaveAttribute('aria-invalid', 'true');
      expect(requests).toEqual([]);
    });
  }

  // Cada valor en su propio test: volver a abrir la misma ruta solo cambiando el fragmento no recarga la página
  for (const value of ['a'.repeat(12), 'a'.repeat(128)]) {
    test(`RF-22: una contraseña de ${String(value.length)} caracteres llega a la API`, async ({ page }) => {
      const link = new EmailLinkPage(page);
      await link.open(`/reset-password#token=${FAKE_TOKEN}`);
      const requests = trackRequests(page, '/auth/reset-password');
      await link.newPassword.fill(value);
      await link.save.click();
      await expect(link.invalid).toBeVisible();
      expect(requests).toEqual(['POST']);
    });
  }

  test('solo con teclado: escribir, mostrar la contraseña y enviar con Enter', async ({ page }) => {
    const link = new EmailLinkPage(page);
    await link.open(`/reset-password#token=${FAKE_TOKEN}`);
    await link.newPassword.focus();
    await page.keyboard.type(NEW_PASSWORD);
    await page.keyboard.press('Tab');
    await expect(link.showPassword).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(link.newPassword).toHaveAttribute('type', 'text');
    await link.newPassword.focus();
    await page.keyboard.press('Enter');
    await expect(link.invalid).toBeVisible();
  });
});

sessionTest('RF-23 (006): /verify-email y /reset-password se abren con la sesión abierta', async ({ signedInPage }) => {
  const link = new EmailLinkPage(signedInPage);
  await link.open(`/verify-email#token=${FAKE_TOKEN}`);
  await expect(link.verify).toBeVisible();
  await link.open(`/reset-password#token=${FAKE_TOKEN}`);
  await expect(link.newPassword).toBeVisible();
});
