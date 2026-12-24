import { LegalDocument } from '../components/legal-document.component';
import { LEGAL_TEXTS } from '../texts/legal.texts';

// Política de privacidad (spec 008 RF-03, RF-05)
export function PrivacyPage() {
  return <LegalDocument content={LEGAL_TEXTS.privacy} />;
}
