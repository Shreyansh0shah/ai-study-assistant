import { getDocument, GlobalWorkerOptions } from "pdfjs-dist/legacy/build/pdf.mjs";
import worker from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url";
import { indexPages } from "./retrieval.js";

GlobalWorkerOptions.workerSrc = worker;

export async function readPdf(file, progress) {
  const data = new Uint8Array(await file.arrayBuffer());
  if (!new TextDecoder().decode(data.slice(0, 1024)).includes("%PDF-")) throw Error("Choose a valid PDF.");
  const task = getDocument({ data, isEvalSupported: false, useSystemFonts: true });
  try {
    const doc = await task.promise;
    if (doc.numPages > 150) throw Error("Choose a PDF with 150 pages or fewer.");
    const pages = [];
    let total = 0;
    for (let n = 1; n <= doc.numPages; n++) {
      progress("Reading page " + n + " of " + doc.numPages);
      const page = await doc.getPage(n);
      const content = await page.getTextContent();
      const text = content.items.map(item => item.str || "").join(" ");
      total += text.length;
      if (total > 600000) throw Error("Too much text. Try a smaller PDF.");
      pages.push(text);
      page.cleanup();
    }
    return {name: file.name, pages: pages.length, retrieve: indexPages(pages)};
  } finally {
    await task.destroy();
  }
}
