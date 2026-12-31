/** The value of a formula at one place, with its first and second derivative there. */
export type Jet = readonly [value: number, slope: number, bend: number];

export type Formula = (x: number) => Jet;

type Binary = (a: Jet, b: Jet) => Jet;

const constant = (value: number): Jet => [value, 0, 0];

/** The chain rule, from the values of the outer function and its two derivatives. */
const chain = ([, slope, bend]: Jet, value: number, first: number, second: number): Jet => [
  value,
  first * slope,
  second * slope ** 2 + first * bend,
];

/** A factor of zero ends a term, also where the power beside it has no value. */
const term = (factor: number, base: number, exponent: number) =>
  factor === 0 ? 0 : factor * base ** exponent;

const power = (base: Jet, exponent: number) =>
  chain(
    base,
    base[0] ** exponent,
    term(exponent, base[0], exponent - 1),
    term(exponent * (exponent - 1), base[0], exponent - 2),
  );

const add: Binary = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const subtract: Binary = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const multiply: Binary = (a, b) => [
  a[0] * b[0],
  a[1] * b[0] + a[0] * b[1],
  a[2] * b[0] + 2 * a[1] * b[1] + a[0] * b[2],
];
const divide: Binary = (a, b) => multiply(a, power(b, -1));

const functions: Record<string, (inner: Jet) => Jet> = {
  abs: (u) => {
    const sign = u[0] === 0 ? NaN : Math.sign(u[0]);
    return chain(u, Math.abs(u[0]), sign, sign * 0);
  },
  sqrt: (u) => power(u, 0.5),
  cbrt: (u) => {
    const root = Math.cbrt(u[0]);
    return chain(u, root, 1 / (3 * root ** 2), -2 / (9 * root ** 5));
  },
  exp: (u) => chain(u, Math.exp(u[0]), Math.exp(u[0]), Math.exp(u[0])),
  ln: (u) => chain(u, Math.log(u[0]), 1 / u[0], -1 / u[0] ** 2),
  sin: (u) => chain(u, Math.sin(u[0]), Math.cos(u[0]), -Math.sin(u[0])),
  atan: (u) => {
    const spread = 1 + u[0] ** 2;
    return chain(u, Math.atan(u[0]), 1 / spread, (-2 * u[0]) / spread ** 2);
  },
  cos: (u) => chain(u, Math.cos(u[0]), -Math.sin(u[0]), -Math.cos(u[0])),
};

/**
 * Reads a formula of `x`, such as `x^3 - 3*x` or `4 / (x^2 - 4)`. It knows `+ - * / ^`, brackets
 * and the functions above, and the exponent of a power is a number. Throws when it cannot be read.
 */
export function readFormula(text: string): Formula {
  const tokens = text.match(/\d+(?:\.\d+)?|[a-z]+|\S/g) ?? [];
  let at = 0;

  const fail = (): never => {
    throw new Error(`Cannot read "${tokens[at] ?? 'the end'}" in the formula "${text}"`);
  };
  const take = (token: string) => {
    if (tokens[at] !== token) return false;
    at += 1;
    return true;
  };
  const need = (token: string) => {
    if (!take(token)) fail();
  };

  function sum(): Formula {
    let left = product();
    for (;;) {
      const operation = take('+') ? add : take('-') ? subtract : undefined;
      if (!operation) return left;
      left = join(operation, left, product());
    }
  }

  function product(): Formula {
    let left = signed();
    for (;;) {
      const operation = take('*') ? multiply : take('/') ? divide : undefined;
      if (!operation) return left;
      left = join(operation, left, signed());
    }
  }

  function signed(): Formula {
    if (!take('-')) return raised();
    const inner = signed();
    return (x) => subtract(constant(0), inner(x));
  }

  function raised(): Formula {
    const base = single();
    if (!take('^')) return base;
    const sign = take('-') ? -1 : 1;
    const exponent = Number(tokens[at]);
    if (Number.isNaN(exponent)) fail();
    at += 1;
    return (x) => power(base(x), sign * exponent);
  }

  function single(): Formula {
    const token = tokens[at] ?? fail();
    at += 1;
    if (token === 'x') return (x) => [x, 1, 0];
    if (/^\d/.test(token)) return () => constant(Number(token));
    const outer = Object.hasOwn(functions, token) ? functions[token] : undefined;
    if (outer) need('(');
    else if (token !== '(') {
      at -= 1;
      fail();
    }
    const inner = sum();
    need(')');
    return outer ? (x) => outer(inner(x)) : inner;
  }

  const formula = sum();
  if (at < tokens.length) fail();
  return formula;
}

const join =
  (operation: Binary, left: Formula, right: Formula): Formula =>
  (x) =>
    operation(left(x), right(x));
