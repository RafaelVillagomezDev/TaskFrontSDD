// Contenido de una página legal (spec 008 RF-04 a RF-07; plan D-1)
export interface LegalSection {
  heading: string;
  paragraphs: readonly string[];
}

export interface LegalDocumentContent {
  title: string;
  sections: readonly LegalSection[];
}

// Una cookie o un dato guardado en el navegador (RF-07)
export interface StorageItem {
  name: string;
  owner: string;
  purpose: string;
  duration: string;
}
