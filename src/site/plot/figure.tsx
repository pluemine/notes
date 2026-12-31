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

/** How long an arrow has to be, as a share of the height of the figure, to have a whole tip. */
const shortest = 0.05;

/** The two strokes at the end of an arrow. They keep their size, and fade as the arrow gets short. */
function Tip({ frame, stroke: { points, look } }: { frame: Frame; stroke: Stroke }) {
  const [[x, y] = [0, 0], [endX, endY] = [0, 0]] = points;
  const length = Math.hypot(endX - x, endY - y) / (frame.top - frame.bottom);
  return (
    <i
      data-look={look}
      style={{
        left: `${acrossIn(frame, endX).toFixed(2)}%`,
        top: `${downIn(frame, endY).toFixed(2)}%`,
        rotate: `${(Math.atan2(y - endY, endX - x) + Math.PI / 4).toFixed(3)}rad`,
        opacity: Math.min(1, length / shortest).toFixed(2),
      }}
    />
  );
}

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
      {strokes.map(
        (stroke, index) => stroke.hasTip && <Tip key={index} frame={frame} stroke={stroke} />,
      )}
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
