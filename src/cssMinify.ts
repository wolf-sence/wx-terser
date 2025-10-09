import path from 'path';
import { readFileSync } from 'fs';
import { extractClassNamesFromWxml, replaceClassNamesInWxml } from './wxmlHandle';
import { extractClassNamesFromWxss, replaceClassNamesInWxss } from './wxssHandle';
import { mapFromIntersection } from './utils';

export async function buildClassMapping(wxmlPath: string, wxssPath: string) {
  const wxmlContent = readFileSync(wxmlPath, 'utf8');
  const wxssContent = readFileSync(wxssPath, 'utf8');
  const wxmlClasses = extractClassNamesFromWxml(wxmlContent);
  const wxssClasses = await extractClassNamesFromWxss(wxssContent);
  return mapFromIntersection(wxmlClasses, wxssClasses);
}

export async function rewriteWithMapping(
  wxmlContent: string,
  wxssContent: string,
  mapping: Map<string, string>
) {
  const newWxml = replaceClassNamesInWxml(wxmlContent, mapping);
  const newWxss = await replaceClassNamesInWxss(wxssContent, mapping);
  return { newWxml, newWxss };
}

