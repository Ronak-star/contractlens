import pdfParse from "pdf-parse";

export interface ExtractedPdf {
  text: string;
  pageCount: number;
}

const MAX_CHARS_FOR_MODEL = 60_000; // keep the AI prompt within a safe token budget

export async function extractPdfText(buffer: Buffer): Promise<ExtractedPdf> {
  const parsed = await pdfParse(buffer);

  const text =
    parsed.text.length > MAX_CHARS_FOR_MODEL
      ? parsed.text.slice(0, MAX_CHARS_FOR_MODEL)
      : parsed.text;

  return {
    text,
    pageCount: parsed.numpages ?? 0,
  };
}
