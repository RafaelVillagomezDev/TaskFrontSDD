import { LegalDocument } from '../components/legal-document.component';
import { StorageList } from '../components/storage-list.component';
import { LEGAL_TEXTS } from '../texts/legal.texts';

// Sobre Kompitu y cookies (spec 008 RF-03, RF-07)
export function AboutPage() {
  return (
    <LegalDocument content={LEGAL_TEXTS.about}>
      <StorageList />
    </LegalDocument>
  );
}
