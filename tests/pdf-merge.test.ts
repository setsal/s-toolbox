import assert from 'node:assert/strict';
import test from 'node:test';
import { PDFDocument } from 'pdf-lib';
import { inspectPdfFile, mergePdfFiles } from '../src/tools/pdf-merge/merge.ts';

async function makeSamplePdfFile(name: string, pages: number): Promise<File> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i++) {
    doc.addPage([200, 200]);
  }
  const bytes = await doc.save();
  return new File([new Uint8Array(bytes)], name, { type: 'application/pdf' });
}

test('inspectPdfFile and mergePdfFiles combine PDFs and preserve total page count', async () => {
  const pdfA = await makeSamplePdfFile('a.pdf', 1);
  const pdfB = await makeSamplePdfFile('b.pdf', 2);

  assert.equal(await inspectPdfFile(pdfA), 1);
  assert.equal(await inspectPdfFile(pdfB), 2);

  const result = await mergePdfFiles([pdfA, pdfB]);
  assert.equal(result.pageCount, 3);
  assert.equal(result.blob.type, 'application/pdf');
  assert.ok(result.blob.size > 0);
});
