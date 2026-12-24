import { Text } from '@shared/ui/text.component';
import { LEGAL_TEXTS } from '../texts/legal.texts';

const { storage } = LEGAL_TEXTS;

// Cookies y datos que se guardan en el navegador (spec 008 RF-07): una ficha por elemento, legible en móvil sin
// desplazamiento horizontal
export function StorageList() {
  return (
    <section className="flex flex-col gap-3">
      <Text as="h2" variant="h4">
        {storage.heading}
      </Text>
      <ul className="flex flex-col gap-3">
        {storage.items.map((item) => (
          <li key={item.name} className="flex flex-col gap-2 rounded-md border border-border p-4">
            <Text as="h3" variant="body" className="font-semibold break-all">
              {item.name}
            </Text>
            <dl className="flex flex-col gap-1">
              <Text as="dt" variant="body-sm" tone="muted">
                {storage.owner}
              </Text>
              <Text as="dd" variant="body-sm">
                {item.owner}
              </Text>
              <Text as="dt" variant="body-sm" tone="muted">
                {storage.purpose}
              </Text>
              <Text as="dd" variant="body-sm">
                {item.purpose}
              </Text>
              <Text as="dt" variant="body-sm" tone="muted">
                {storage.duration}
              </Text>
              <Text as="dd" variant="body-sm">
                {item.duration}
              </Text>
            </dl>
          </li>
        ))}
      </ul>
    </section>
  );
}
