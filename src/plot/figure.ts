import type { Figure, Piece } from '@/content/figure';
import { spread } from './area';
import { readFormula } from './formula';

type Point = readonly [x: number, y: number];

/** One line or surface of a figure, as places in its own plane. */
export interface Stroke {
  points: Point[];
  isClosed: boolean;
  look: 'line' | 'faint' | 'dashed' | 'filled' | 'dot' | 'first' | 'second' | 'third';
  /** It ends in the tip of an arrow. */
  hasTip?: true;
}

interface FigureLabel {
  at: Point;
  side: Figure['labels'][number]['side'];
  text?: string | undefined;
  value?: number | undefined;
  unit?: string | undefined;
  decimals?: number | undefined;
}

export interface DrawnFigure {
  strokes: Stroke[];
  labels: FigureLabel[];
}

/** How high the circle of a base looks, as a share of its width. */
const flatness = 0.28;
/** The step between two places on a circle, in degrees. */
const step = 5;
/** The pieces that the line of a trail is made of. */
const trailSteps = 60;
/** Keeps a dot that is due now from missing its turn. */
const nothing = 1e-9;

type Size = (x: number) => number;
type Place = (x: number) => Point;

function readSize(size: string | number): Size {
  if (typeof size === 'number') return () => size;
  const formula = readFormula(size);
  return (x) => formula(x)[0];
}

const readPlace = ([across, up]: readonly [string | number, string | number]) => {
  const [first, second] = [readSize(across), readSize(up)];
  return (x: number): Point => [first(x), second(x)];
};

/** The places on a circle from one angle to another, seen from the side when it is flat. */
function round([x, y]: Point, radius: number, from = 0, to = 360, height = radius): Point[] {
  const count = Math.max(1, Math.ceil(Math.abs(to - from) / step));
  return Array.from({ length: count + 1 }, (_, index) => {
    const angle = ((from + ((to - from) * index) / count) * Math.PI) / 180;
    return [x + radius * Math.cos(angle), y + height * Math.sin(angle)];
  });
}

/** A cylinder or a cone: its surface, the edges in front, and the one behind as a dashed line. */
function solidOf(
  kind: 'cylinder' | 'cone',
  [x, y]: Point,
  radius: number,
  height: number,
  isOpen: boolean,
  isFaint: boolean,
): Stroke[] {
  const flat = radius * flatness;
  const end: Point = [x, y + height];
  const [far, near] = [round([x, y], radius, 0, 180, flat), round([x, y], radius, 180, 360, flat)];
  const top = kind === 'cone' ? [end] : round(end, radius, 0, 180, flat).filter(() => radius > 0);
  const line = isFaint ? 'faint' : 'line';
  // The base of a cone on its tip is a surface that is looked down on.
  const isTurned = kind === 'cone' && height < 0;
  const side: Point[] = [...near, ...top];
  const strokes: Stroke[] = [];
  if (!isFaint) strokes.push({ points: side, isClosed: true, look: 'filled' });
  if (isTurned) {
    if (!isFaint)
      strokes.push({ points: round([x, y], radius, 0, 360, flat), isClosed: true, look: 'filled' });
    strokes.push({ points: far, isClosed: false, look: line });
  } else if (!isFaint) strokes.push({ points: far, isClosed: false, look: 'dashed' });
  strokes.push({ points: near, isClosed: false, look: line });
  if (kind === 'cone') {
    strokes.push({ points: [[x - radius, y], end, [x + radius, y]], isClosed: false, look: line });
    return strokes;
  }
  for (const edge of [x - radius, x + radius]) {
    strokes.push({
      points: [
        [edge, y],
        [edge, y + height],
      ],
      isClosed: false,
      look: line,
    });
  }
  const lid = round(end, radius, 0, 360, flat);
  if (!isOpen && !isFaint) strokes.push({ points: lid, isClosed: true, look: 'filled' });
  strokes.push({ points: lid, isClosed: true, look: line });
  return strokes;
}

function readPiece(piece: Piece): (x: number) => Stroke[] {
  if ('points' in piece) {
    const places = piece.points.map(readPlace);
    const { isClosed = false, look = 'line' } = piece;
    return (x) => [{ points: places.map((place) => place(x)), isClosed, look }];
  }
  if ('arrow' in piece) {
    const [start, end] = piece.arrow.map(readPlace) as [Place, Place];
    return (x) => [{ points: [start(x), end(x)], isClosed: false, look: piece.line, hasTip: true }];
  }
  if ('trail' in piece) {
    const { since, every } = piece;
    const place = readPlace(piece.trail);
    return (x) => {
      const count = Math.floor((x - since) / every + nothing) + 1;
      const dots = Array.from({ length: count }, (_, index): Stroke => {
        const dot = place(since + index * every);
        return { points: [dot, dot], isClosed: false, look: 'dot' };
      });
      const way = spread(since, x, trailSteps).map(place);
      return [{ points: way, isClosed: false, look: 'faint' }, ...dots];
    };
  }
  const radius = readSize(piece.radius);
  if ('solid' in piece) {
    const [base, height] = [readPlace(piece.base), readSize(piece.height)];
    const { solid, isOpen = false, look } = piece;
    return (x) => solidOf(solid, base(x), radius(x), height(x), isOpen, look === 'faint');
  }
  const [center, from, to] = [
    readPlace(piece.center),
    readSize(piece.from ?? 0),
    readSize(piece.to ?? 360),
  ];
  const { look = 'line' } = piece;
  const isClosed = piece.from === undefined && piece.to === undefined;
  return (x) => [{ points: round(center(x), radius(x), from(x), to(x)), isClosed, look }];
}

/** Reads the formulas of a figure once. The result says how the figure looks for any x. */
export function readFigure({ pieces, labels }: Figure): (x: number) => DrawnFigure {
  const read = pieces.map(readPiece);
  const words = labels.map(({ at, value, ...rest }) => ({
    ...rest,
    at: readPlace(at),
    value: value === undefined ? undefined : readSize(value),
  }));
  return (x) => ({
    strokes: read.flatMap((piece) => piece(x)),
    labels: words.map(({ at, value, ...rest }) => ({ ...rest, at: at(x), value: value?.(x) })),
  });
}
