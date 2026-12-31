import type { Curve, Drawing as DrawingContent } from '@/content/chapter';
import { MathText, RichText } from '../math/math-text';
import { Approach } from './approach';
import { Area } from './area';
import { Between } from './between';
import { Choice } from './choice';
import { Compare } from './compare';
import { Course } from './course';
import { Decide } from './decide';
import { Length } from './length';
import { Limit } from './limit';
import { Motion } from './motion';
import { Near } from './near';
import { Powers } from './powers';
import { Range } from './range';
import { Reach } from './reach';
import { Secant } from './secant';
import { Shape } from './shape';
import { Sketch } from './sketch';
import { Slices } from './slices';
import { Slopes } from './slopes';
import { Split } from './split';
import { Swap } from './swap';
import { Trace } from './trace';
import { Trade } from './trade';
import { Turn } from './turn';

const written = ({ math }: Pick<Curve, 'math'>) => <MathText key={math} math={math} />;

const rich = (text: string) => <RichText key={text} text={text} />;

/** The drawing of a part, with its formulas already set. */
export function Drawing({ drawing }: { drawing: DrawingContent }) {
  switch (drawing.kind) {
    case 'near':
      return (
        <Near
          drawing={drawing}
          formulas={drawing.curves.map(written)}
          names={drawing.curves.map(({ name }) => rich(name))}
        />
      );
    case 'secant':
      return (
        <Secant
          drawing={drawing}
          formulas={drawing.curves.map(({ curve }) => written(curve))}
          names={drawing.curves.map(({ name }) => rich(name))}
        />
      );
    case 'slopes':
      return (
        <Slopes
          drawing={drawing}
          formulas={drawing.curves.map(({ curve }) => written(curve))}
          names={drawing.curves.map(({ name }) => rich(name))}
        />
      );
    case 'trace':
      return (
        <Trace drawing={drawing} formulas={drawing.curves.map(({ curve }) => written(curve))} />
      );
    case 'range':
      return <Range drawing={drawing} formula={written(drawing.curve)} />;
    case 'approach':
      return (
        <Approach drawing={drawing} formulas={drawing.curves.map(({ curve }) => written(curve))} />
      );
    case 'choice':
      return (
        <Choice drawing={drawing} formulas={drawing.curves.map(({ curve }) => written(curve))} />
      );
    case 'motion':
      return (
        <Motion drawing={drawing} formulas={drawing.curves.map(({ curve }) => written(curve))} />
      );
    case 'course':
      return (
        <Course
          drawing={drawing}
          formulas={drawing.curves.map(written)}
          names={drawing.curves.map(({ name }) => rich(name))}
        />
      );
    case 'limit':
      return (
        <Limit
          drawing={drawing}
          formulas={drawing.curves.map(written)}
          names={drawing.curves.map(({ name }) => rich(name))}
        />
      );
    case 'area':
      return (
        <Area drawing={drawing} formulas={drawing.curves.map(({ curve }) => written(curve))} />
      );
    case 'swap':
      return <Swap drawing={drawing} formulas={drawing.curves.map(written)} />;
    case 'trade':
      return (
        <Trade
          drawing={drawing}
          formulas={drawing.curves.map(written)}
          names={drawing.curves.map(({ name }) => rich(name))}
        />
      );
    case 'split':
      return (
        <Split
          drawing={drawing}
          formulas={drawing.curves.map(written)}
          names={drawing.curves.map(({ name }) => rich(name))}
          pieces={drawing.curves.map(({ pieces }) => pieces.map(({ name }) => rich(name)))}
        />
      );
    case 'between':
      return (
        <Between
          drawing={drawing}
          formulas={drawing.curves.map(written)}
          names={drawing.curves.map(({ name }) => rich(name))}
        />
      );
    case 'turn':
      return (
        <Turn
          drawing={drawing}
          formulas={drawing.curves.map(written)}
          names={drawing.curves.map(({ name }) => rich(name))}
        />
      );
    case 'length':
      return (
        <Length
          drawing={drawing}
          formulas={drawing.curves.map(written)}
          names={drawing.curves.map(({ name }) => rich(name))}
        />
      );
    case 'reach':
      return (
        <Reach
          drawing={drawing}
          formulas={drawing.curves.map(written)}
          names={drawing.curves.map(({ name }) => rich(name))}
        />
      );
    case 'compare':
      return (
        <Compare
          drawing={drawing}
          formulas={drawing.curves.map(written)}
          names={drawing.curves.map(({ name }) => rich(name))}
        />
      );
    case 'powers':
      return <Powers drawing={drawing} formula={written(drawing)} />;
    case 'slices':
      return (
        <Slices drawing={drawing} formulas={drawing.curves.map(({ curve }) => written(curve))} />
      );
    case 'shape':
      return (
        <Shape
          drawing={drawing}
          formulas={drawing.curves.map(written)}
          names={drawing.curves.map(({ name }) => rich(name))}
        />
      );
    case 'decide':
      return (
        <Decide
          drawing={drawing}
          names={drawing.examples.map(({ name }) => rich(name))}
          says={drawing.examples.map(({ says }) => rich(says))}
        />
      );
    case 'sketch':
      return (
        <Sketch drawing={drawing} formulas={drawing.curves.map(({ curve }) => written(curve))} />
      );
  }
}
