import type { Figure as FigureContent } from '@/content/figure';
import type { DrawnFigure, Stroke } from '@/plot/figure';
import { classNames } from '@/ui/class-names';
import styles from './figure.module.css';
import { acrossIn, downIn, type Frame } from './frame';
import { formatMoving, withUnit } from './numbers';

const pathOfStroke = (frame: Frame, { points, isClosed }: Stroke) =>
  points
    .map(
      ([x, y], index) =>
        `${index === 0 ? 'M' : 'L'}${acrossIn(frame, x).toFixed(2)} ${downIn(frame, y).toFixed(2)}`,
    )
    .join('') + (isClosed ? 'Z' : '');

/** A shape with its sizes written beside it. It keeps its proportions at every size. */
export function Figure({
  figure: frame,
  drawn: { strokes, labels },
  isBest = false,
  className,
}: {
  figure: FigureContent;
  /** The figure for one x, from `readFigure`. */
  drawn: DrawnFigure;
  /** Marks the shape of the best choice. */
  isBest?: boolean;
  className?: string | undefined;
}) {
  return (
    <div
      className={classNames(styles.figure, className)}
      style={{ '--ratio': (frame.to - frame.from) / (frame.top - frame.bottom) }}
      data-best={isBest}
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {strokes.map((stroke, index) => (
          <path key={index} d={pathOfStroke(frame, stroke)} data-look={stroke.look} />
        ))}
      </svg>
      {labels.map(({ at: [x, y], side, text = '', value, unit, decimals = 1 }, index) => (
        <span
          key={index}
          data-side={side}
          style={{
            left: `${acrossIn(frame, x).toFixed(2)}%`,
            top: `${downIn(frame, y).toFixed(2)}%`,
          }}
        >
          {`${text} ${value === undefined ? '' : withUnit(formatMoving(value, decimals), unit)}`.trim()}
        </span>
      ))}
    </div>
  );
}
