import type { Locator, Page } from '@playwright/test';

// Páginas de los enlaces del email (spec 006): /verify-email y /reset-password. Solo localizadores accesibles
export class EmailLinkPage {
  private readonly page: Page;
  readonly verifyHeading: Locator;
  readonly verify: Locator;
  readonly resetHeading: Locator;
  readonly newPassword: Locator;
  readonly save: Locator;
  readonly showPassword: Locator;
  readonly invalid: Locator;
  readonly requestAnother: Locator;

  constructor(page: Page) {
    this.page = page;
    this.verifyHeading = page.getByRole('heading', { level: 1, name: 'Verifica tu email' });
    this.verify = page.getByRole('button', { name: /^(Verificar email|Verificando…)$/ });
    this.resetHeading = page.getByRole('heading', { level: 1, name: 'Elige una contraseña nueva' });
    this.newPassword = page.getByLabel('Contraseña nueva', { exact: true });
    this.save = page.getByRole('button', { name: /^(Guardar contraseña|Guardando…)$/ });
    this.showPassword = page.getByRole('button', { name: 'Mostrar contraseña' });
    this.invalid = page.getByRole('status').filter({ hasText: 'El enlace no es válido o ha caducado.' });
    this.requestAnother = page.getByRole('link', { name: 'Pedir otro enlace' });
  }

  async open(path: string): Promise<void> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }
}
