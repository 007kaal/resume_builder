import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import mammoth from 'mammoth';

export interface ParsedFile {
  filename: string;
  content: string;
  type: 'pdf' | 'json' | 'doc' | 'docx' | 'unknown';
}

export async function parseFile(buffer: Buffer, filename: string): Promise<ParsedFile> {
  const extension = filename.toLowerCase().split('.').pop() || '';

  try {
    switch (extension) {
      case 'pdf':
        return await parsePdf(buffer, filename);
      case 'json':
        return parseJson(buffer, filename);
      case 'doc':
      case 'docx':
        return await parseDocx(buffer, filename);
      default:
        // Try to parse as text
        return {
          filename,
          content: buffer.toString('utf-8'),
          type: 'unknown',
        };
    }
  } catch (error) {
    console.error(`Error parsing file ${filename}:`, error);
    throw new Error(`Failed to parse file: ${filename}. ${error instanceof Error ? error.message : ''}`);
  }
}

async function parsePdf(buffer: Buffer, filename: string): Promise<ParsedFile> {
  try {
    // Convert buffer to Uint8Array
    const data = new Uint8Array(buffer);

    // Load the PDF document
    const loadingTask = pdfjsLib.getDocument({ data });
    const pdf = await loadingTask.promise;

    let fullText = '';

    // Extract text from each page
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .filter((item) => 'str' in item)
        .map((item) => (item as { str: string }).str)
        .join(' ');
      fullText += pageText + '\n';
    }

    return {
      filename,
      content: fullText.trim(),
      type: 'pdf',
    };
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error(`Failed to parse PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

function parseJson(buffer: Buffer, filename: string): ParsedFile {
  const text = buffer.toString('utf-8');
  // Validate it's valid JSON
  const parsed = JSON.parse(text);
  // Return formatted JSON for better readability
  return {
    filename,
    content: JSON.stringify(parsed, null, 2),
    type: 'json',
  };
}

async function parseDocx(buffer: Buffer, filename: string): Promise<ParsedFile> {
  const result = await mammoth.extractRawText({ buffer });
  return {
    filename,
    content: result.value,
    type: filename.endsWith('.docx') ? 'docx' : 'doc',
  };
}

export function formatFileContext(files: ParsedFile[]): string {
  if (files.length === 0) return '';

  const fileContexts = files.map(file => {
    return `--- File: ${file.filename} (${file.type}) ---\n${file.content}\n--- End of ${file.filename} ---`;
  });

  return '\n\nThe user has uploaded the following files for context:\n\n' + fileContexts.join('\n\n');
}
