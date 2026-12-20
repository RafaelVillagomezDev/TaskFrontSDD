import type { Locator, Page } from '@playwright/test';

// Formularios para pedir otro enlace (spec 006 RF-07 a RF-09): /resend-verification y /forgot-password comparten
// estructura; solo cambian la ruta y el título. Solo localizadores accesibles (AGENTS.md §2)
export class RequestLinkPage {
  private readonly page: Page;
  private readonly path: string;
  readonly heading: Locator;
  readonly email: Locator;
  readonly submit: Locator;
  readonly sent: Locator;
  readonly backToLogin: Locator;
  readonly verified: Locator;

  constructor(page: Page, path: string, title: string) {
    this.page = page;
    this.path = path;
    this.heading = page.getByRole('heading', { level: 1, name: title });
    this.email = page.getByLabel('Email');
    this.submit = page.getByRole('button', { name: /^(Enviar enlace|Enviando…)$/ });
    this.sent = page.getByRole('status');
    this.backToLogin = page.getByRole('link', { name: 'Volver a iniciar sesión' });
    this.verified = page.getByText('Comprobación completada.');
  }

  // Abre la pantalla y espera a que Turnstile entregue el token (spec 005 RF-01)
  async goto(): Promise<void> {
    await this.page.goto(this.path, { waitUntil: 'domcontentloaded' });
    await this.heading.waitFor();
    await this.verified.waitFor();
  }
}
