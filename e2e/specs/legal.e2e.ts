import { expect, test } from '../fixtures/tasks.fixture';
import { expectResponsive } from '../fixtures/responsive.fixture';
import { LegalPage, type LegalPath } from '../pages/legal.po';
import { LoginPage } from '../pages/login.po';
import { RegisterPage } from '../pages/register.po';

const LEGAL_TEXT =
  'Al pulsar «Crear cuenta», aceptas las Condiciones de uso de Kompitu y confirmas que has leído cómo tratamos tus datos.';

const MAX_TABS = 5;

const PAGES: readonly { path: LegalPath; title: string; section: string }[] = [
  { path: '/terms', title: 'Condiciones de uso', section: 'Un proyecto de demostración' },
  { path: '/privacy', title: 'Política de privacidad', section: 'Tus derechos' },
  { path: '/about', title: 'Sobre Kompitu y cookies', section: 'Qué se guarda en tu navegador' },
];

test.describe('HU-01 (008): saber qué acepto al crear la cuenta', () => {
  test('RF-01 y RF-02 (008): el registro enlaza a las páginas legales y, al volver, conserva el email y el nombre', async ({
    page,
  }, testInfo) => {
    const register = new RegisterPage(page);
    await register.goto();
    await expect(page.getByText(LEGAL_TEXT)).toBeVisible();
    await expectResponsive(page, testInfo, [register.password]);

    await register.email.fill('ana@example.com');
    await register.password.fill('correct horse battery');
    await register.name.fill('Ana');
    const legal = new LegalPage(page);
    await legal.link('Política de privacidad').click();
    await expect(legal.heading('Política de privacidad')).toBeVisible();
    await expect(page).toHaveURL('/privacy');

    await page.goBack();
    await expect(register.heading).toBeVisible();
    await expect(register.email).toHaveValue('ana@example.com');
    await expect(register.name).toHaveValue('Ana');
    await expect(register.password).toHaveValue('');
  });

  test('RF-01 (008): solo con teclado, un enlace legal se alcanza con el tabulador y se abre con Intro', async ({
    page,
  }) => {
    const register = new RegisterPage(page);
    await register.goto();
    const terms = new LegalPage(page).link('Condiciones de uso');
    await register.submit.focus();
    // Desde el botón «Crear cuenta», el primer enlace legal llega en pocos tabuladores
    for (let presses = 0; presses < MAX_TABS; presses += 1) {
      if (await terms.evaluate((element) => element === document.activeElement)) break;
      await page.keyboard.press('Tab');
    }
    await expect(terms).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(new LegalPage(page).heading('Condiciones de uso')).toBeVisible();
  });
});

test.describe('HU-02 (008): leer las páginas legales', () => {
  for (const { path, title, section } of PAGES) {
    test(`RF-03 y RF-04 (008): ${path} sin sesión muestra título, fecha, secciones y enlaces, y vuelve al inicio de sesión`, async ({
      page,
    }, testInfo) => {
      const legal = new LegalPage(page);
      await legal.goto(path);
      await expect(legal.heading(title)).toBeVisible();
      await expect(legal.updatedAt).toBeVisible();
      await expect(page.getByRole('heading', { level: 2, name: section })).toBeVisible();
      await expect(legal.links.getByRole('link')).toHaveCount(PAGES.length);
      await expectResponsive(page, testInfo);

      await legal.back.click();
      await expect(new LoginPage(page).heading).toBeVisible();
    });
  }

  test('RF-03 y RF-04 (008): con sesión, las páginas se abren y «Volver a Kompitu» lleva al tablero', async ({
    page,
    board,
  }) => {
    await board.board.waitFor();
    const legal = new LegalPage(page);
    await legal.goto('/about');
    await expect(legal.heading('Sobre Kompitu y cookies')).toBeVisible();
    await legal.link('Condiciones de uso').click();
    await expect(legal.heading('Condiciones de uso')).toBeVisible();
    await legal.back.click();
    await expect(board.heading).toBeVisible();
  });
});
