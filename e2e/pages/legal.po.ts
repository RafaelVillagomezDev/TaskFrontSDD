import type { Locator, Page } from '@playwright/test';

export type LegalPath = '/terms' | '/privacy' | '/about';

// Page object de las páginas legales (spec 008): solo localizadores accesibles (AGENTS.md §2)
export class LegalPage {
  private readonly page: Page;
  readonly updatedAt: Locator;
  readonly links: Locator;
  readonly back: Locator;

  constructor(page: Page) {
    this.page = page;
    this.updatedAt = page.getByText('Última actualización: 24 de diciembre de 2026');
    this.links = page.getByRole('navigation', { name: 'Páginas legales' });
    this.back = page.getByRole('link', { name: 'Volver a Kompitu' });
  }

  heading(name: string): Locator {
    return this.page.getByRole('heading', { level: 1, name });
  }

  link(name: string): Locator {
    return this.links.getByRole('link', { name });
  }

  async goto(path: LegalPath): Promise<void> {
    await this.page.goto(path);
  }
}
