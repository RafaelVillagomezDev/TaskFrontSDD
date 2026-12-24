import { LegalDocument } from '../components/legal-document.component';
import { LEGAL_TEXTS } from '../texts/legal.texts';

// Condiciones de uso (spec 008 RF-03, RF-06)
export function TermsPage() {
  return <LegalDocument content={LEGAL_TEXTS.terms} />;
}
