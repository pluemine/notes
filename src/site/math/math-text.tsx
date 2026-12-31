import katex from 'katex';

/** One formula, written in LaTeX. It is set while the site is built, so no page has to do it. */
export function MathText({ math, isBlock = false }: { math: string; isBlock?: boolean }) {
  const html = katex.renderToString(math, { displayMode: isBlock, throwOnError: true });
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

/** A unit right after a number. The two stay on one line. */
const unit = /^ (?=(?:[ckm]?m|rad|baht|s|h)(?:[²³]|\b))/;

/** Text with formulas between dollar signs. */
export function RichText({ text }: { text: string }) {
  return text
    .split('$')
    .map((piece, index) =>
      index % 2 === 1 ? (
        <MathText key={index} math={piece} />
      ) : index > 0 ? (
        piece.replace(unit, '\u00a0')
      ) : (
        piece
      ),
    );
}
