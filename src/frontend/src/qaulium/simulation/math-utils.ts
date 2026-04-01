/**
 * Qaulium AI - Quantum Math Utilities
 * Complex number arithmetic and linear algebra for quantum simulation.
 */

export interface Complex {
  re: number;
  im: number;
}

// ---------- Complex arithmetic ----------

export const complex = (re: number, im = 0): Complex => ({ re, im });
export const ZERO: Complex = { re: 0, im: 0 };
export const ONE: Complex = { re: 1, im: 0 };
export const I_UNIT: Complex = { re: 0, im: 1 };

export function add(a: Complex, b: Complex): Complex {
  return { re: a.re + b.re, im: a.im + b.im };
}

export function sub(a: Complex, b: Complex): Complex {
  return { re: a.re - b.re, im: a.im - b.im };
}

export function mul(a: Complex, b: Complex): Complex {
  return {
    re: a.re * b.re - a.im * b.im,
    im: a.re * b.im + a.im * b.re,
  };
}

export function scale(a: Complex, s: number): Complex {
  return { re: a.re * s, im: a.im * s };
}

export function conj(a: Complex): Complex {
  return { re: a.re, im: -a.im };
}

export function abs2(a: Complex): number {
  return a.re * a.re + a.im * a.im;
}

export function abs(a: Complex): number {
  return Math.sqrt(abs2(a));
}

export function phase(a: Complex): number {
  return Math.atan2(a.im, a.re);
}

export function fromPolar(r: number, theta: number): Complex {
  return { re: r * Math.cos(theta), im: r * Math.sin(theta) };
}

export function expI(theta: number): Complex {
  return { re: Math.cos(theta), im: Math.sin(theta) };
}

export function equals(a: Complex, b: Complex, eps = 1e-10): boolean {
  return Math.abs(a.re - b.re) < eps && Math.abs(a.im - b.im) < eps;
}

export function toString(c: Complex, precision = 4): string {
  const re = c.re.toFixed(precision);
  const im = c.im.toFixed(precision);
  if (Math.abs(c.im) < 1e-10) return re;
  if (Math.abs(c.re) < 1e-10) return `${im}i`;
  const sign = c.im >= 0 ? "+" : "";
  return `${re}${sign}${im}i`;
}

// ---------- State vector / matrix utilities ----------

/** A state vector: array of 2^n complex amplitudes */
export type StateVector = Complex[];

/** A 2x2 or 4x4 unitary matrix stored row-major */
export type Matrix = Complex[][];

export function identityMatrix(n: number): Matrix {
  const m: Matrix = [];
  for (let i = 0; i < n; i++) {
    m[i] = [];
    for (let j = 0; j < n; j++) {
      m[i][j] = i === j ? ONE : ZERO;
    }
  }
  return m;
}

export function matMul(a: Matrix, b: Matrix): Matrix {
  const rows = a.length;
  const cols = b[0].length;
  const inner = b.length;
  const result: Matrix = [];
  for (let i = 0; i < rows; i++) {
    result[i] = [];
    for (let j = 0; j < cols; j++) {
      let sum = ZERO;
      for (let k = 0; k < inner; k++) {
        sum = add(sum, mul(a[i][k], b[k][j]));
      }
      result[i][j] = sum;
    }
  }
  return result;
}

/** Tensor (Kronecker) product of two matrices */
export function tensorProduct(a: Matrix, b: Matrix): Matrix {
  const aRows = a.length;
  const aCols = a[0].length;
  const bRows = b.length;
  const bCols = b[0].length;
  const result: Matrix = [];
  for (let i = 0; i < aRows * bRows; i++) {
    result[i] = [];
    for (let j = 0; j < aCols * bCols; j++) {
      const ai = Math.floor(i / bRows);
      const bi = i % bRows;
      const aj = Math.floor(j / bCols);
      const bj = j % bCols;
      result[i][j] = mul(a[ai][aj], b[bi][bj]);
    }
  }
  return result;
}

/** Apply a matrix to a state vector */
export function applyMatrix(m: Matrix, sv: StateVector): StateVector {
  const n = sv.length;
  const result: StateVector = new Array(n);
  for (let i = 0; i < n; i++) {
    let sum = ZERO;
    for (let j = 0; j < n; j++) {
      sum = add(sum, mul(m[i][j], sv[j]));
    }
    result[i] = sum;
  }
  return result;
}

/** Compute measurement probabilities from state vector */
export function probabilities(sv: StateVector): number[] {
  return sv.map((c) => abs2(c));
}

/** Normalize a state vector */
export function normalize(sv: StateVector): StateVector {
  const norm = Math.sqrt(sv.reduce((sum, c) => sum + abs2(c), 0));
  if (norm < 1e-15) return sv;
  return sv.map((c) => scale(c, 1 / norm));
}

/** Create an initial |0...0⟩ state for n qubits */
export function initialState(numQubits: number): StateVector {
  const size = 1 << numQubits;
  const sv: StateVector = new Array(size);
  for (let i = 0; i < size; i++) {
    sv[i] = i === 0 ? ONE : ZERO;
  }
  return sv;
}

/** Format a basis state label like |010⟩ */
export function basisLabel(index: number, numQubits: number): string {
  return `|${index.toString(2).padStart(numQubits, "0")}⟩`;
}
