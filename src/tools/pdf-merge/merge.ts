export interface MergeResult {
  blob: Blob;
  pageCount: number;
}

export async function inspectPdfFile(file: File): Promise<number> {
  const { PDFDocument } = await import('pdf-lib');
  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes);
  return doc.getPageCount();
}

export async function mergePdfFiles(files: File[]): Promise<MergeResult> {
  const { PDFDocument } = await import('pdf-lib');
  const merged = await PDFDocument.create();

  for (const file of files) {
    const bytes = await file.arrayBuffer();
    const src = await PDFDocument.load(bytes);
    const pages = await merged.copyPages(src, src.getPageIndices());
    for (const page of pages) {
      merged.addPage(page);
    }
  }

  const saved = await merged.save();
  const buffer = new Uint8Array(saved).buffer;
  return {
    blob: new Blob([buffer], { type: 'application/pdf' }),
    pageCount: merged.getPageCount(),
  };
}
