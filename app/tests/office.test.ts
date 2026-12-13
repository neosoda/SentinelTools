import { describe, it, expect } from 'vitest';
import { decodeXml, docxParagraphs, pptxSlideParagraphs, sortSlideNames, wrapText, toSupportedChars } from '../src/lib/office';

describe('office text extraction', () => {
  it('décode les entités XML (nommées, décimales, hexadécimales)', () => {
    expect(decodeXml('Tom &amp; Jerry &lt;3 &#233;t&#xE9; &quot;x&quot;')).toBe('Tom & Jerry <3 été "x"');
    expect(decodeXml('&#99999999;')).toBe('&#99999999;');
  });
  it('docx : un élément par paragraphe, titres, tabulations, sauts de ligne', () => {
    const xml = '<w:body><w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Titre &amp; co</w:t></w:r></w:p>' +
      '<w:p><w:r><w:t xml:space="preserve">Un </w:t></w:r><w:r><w:t>deux</w:t></w:r><w:r><w:tab/></w:r><w:r><w:t>trois</w:t></w:r><w:r><w:br/></w:r><w:r><w:t>fin</w:t></w:r></w:p><w:p/></w:body>';
    const p = docxParagraphs(xml);
    expect(p.map((x) => x.text)).toEqual(['Titre & co', 'Un deux    trois\nfin', '']);
    expect(p[0].heading).toBe(1);
    expect(p[1].heading).toBe(0);
  });
  it('pptx : paragraphes de diapositive, tri numérique des diapositives', () => {
    const xml = '<a:p><a:r><a:t>Titre</a:t></a:r></a:p><a:p><a:r><a:t>Point </a:t></a:r><a:r><a:t>A</a:t></a:r></a:p><a:p></a:p>';
    expect(pptxSlideParagraphs(xml)).toEqual(['Titre', 'Point A']);
    expect(sortSlideNames(['ppt/slides/slide10.xml', 'ppt/slides/slide2.xml', 'ppt/slides/slide1.xml'])).toEqual(['ppt/slides/slide1.xml', 'ppt/slides/slide2.xml', 'ppt/slides/slide10.xml']);
  });
  it('césure : coupe aux espaces, coupe les mots trop longs, conserve les lignes vides', () => {
    expect(wrapText('aaa bbb ccc', 7)).toEqual(['aaa bbb', 'ccc']);
    expect(wrapText('abcdefghij', 4)).toEqual(['abcd', 'efgh', 'ij']);
    expect(wrapText('a\n\nb', 10)).toEqual(['a', '', 'b']);
    for (const l of wrapText('lorem ipsum dolor sit amet consectetur adipiscing elit', 12)) expect(l.length).toBeLessThanOrEqual(12);
  });
  it('remplace les caractères hors police standard sans planter', () => {
    const ok = new Set([...'abcq é'].map((c) => c.codePointAt(0)!));
    expect(toSupportedChars('abc é “q” – 😀 中', ok)).toBe('abc é "q" - ? ?');
  });
});
