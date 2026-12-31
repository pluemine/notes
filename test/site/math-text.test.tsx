import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { RichText } from '@/site/math/math-text';

const wordsAfter = (text: string) =>
  renderToStaticMarkup(<RichText text={text} />).replace(/^.*<\/span>/s, '');

describe('RichText', () => {
  it('keeps a number and its unit on one line', () => {
    expect(['$3$ cm high', '$5$ cm²/s', '$2$ m.', '$4$ s'].map(wordsAfter)).toEqual([
      '\u00a0cm high',
      '\u00a0cm²/s',
      '\u00a0m.',
      '\u00a0s',
    ]);
  });

  it('leaves other words alone', () => {
    expect(['$x$ has', '$x$ stays', '$x$ more'].map(wordsAfter)).toEqual([
      ' has',
      ' stays',
      ' more',
    ]);
  });
});
