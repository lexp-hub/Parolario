const ALLOWED_CHARS = /^[0-9+\-*/=]+$/;

/**
 * Valuta un'espressione aritmetica sicura (senza eval) rispettando la precedenza * / su + -.
 * Ritorna null se la sintassi non è valida, se ci sono zeri iniziali o divisioni non intere.
 */
function evaluateArithmetic(expr: string): number | null {
  if (!expr || !/^[0-9+\-*/]+$/.test(expr)) return null;
  if (/^[+\-*/]|[+\-*/]$/.test(expr)) return null;
  if (/[+\-*/]{2,}/.test(expr)) return null;

  const tokens: string[] = [];
  let num = '';
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (ch >= '0' && ch <= '9') {
      num += ch;
    } else {
      if (num.length > 1 && num.startsWith('0')) return null;
      tokens.push(num);
      tokens.push(ch);
      num = '';
    }
  }
  if (num.length > 1 && num.startsWith('0')) return null;
  tokens.push(num);

  // Pass 1: * and /
  const afterMulDiv: (number | string)[] = [Number(tokens[0])];
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i];
    const rhs = Number(tokens[i + 1]);
    if (op === '*') {
      const lhs = afterMulDiv.pop() as number;
      afterMulDiv.push(lhs * rhs);
    } else if (op === '/') {
      const lhs = afterMulDiv.pop() as number;
      if (rhs === 0 || lhs % rhs !== 0) return null;
      afterMulDiv.push(lhs / rhs);
    } else {
      afterMulDiv.push(op, rhs);
    }
  }

  // Pass 2: + and -
  let total = afterMulDiv[0] as number;
  for (let i = 1; i < afterMulDiv.length; i += 2) {
    const op = afterMulDiv[i];
    const rhs = afterMulDiv[i + 1] as number;
    total = op === '+' ? total + rhs : total - rhs;
  }

  return Number.isFinite(total) ? total : null;
}

export function validateEquation(expr: string): { valid: boolean; error?: string } {
  if (expr.length !== 8) {
    return { valid: false, error: 'Inserisci esattamente 8 simboli' };
  }
  if (!ALLOWED_CHARS.test(expr)) {
    return { valid: false, error: 'Carattere non ammesso' };
  }
  const eqCount = (expr.match(/=/g) || []).length;
  if (eqCount !== 1) {
    return { valid: false, error: 'Serve esattamente un segno =' };
  }
  const [lhs, rhs] = expr.split('=');
  if (!lhs || !rhs) {
    return { valid: false, error: 'Equazione incompleta' };
  }
  if (!/^[0-9]+$/.test(rhs)) {
    return { valid: false, error: 'Dopo il segno = ci vuole un numero' };
  }
  if (rhs.length > 1 && rhs.startsWith('0')) {
    return { valid: false, error: 'Nessuno zero iniziale nel risultato' };
  }
  if (!/[+\-*/]/.test(lhs)) {
    return { valid: false, error: 'Serve almeno un operatore (+, -, *, /)' };
  }

  const leftVal = evaluateArithmetic(lhs);
  if (leftVal === null) {
    return { valid: false, error: 'Espressione non valida o divisione non esatta' };
  }
  const rightVal = Number(rhs);
  if (leftVal !== rightVal) {
    return { valid: false, error: `Il conto fa ${leftVal}, non ${rightVal}!` };
  }
  return { valid: true };
}

function randInt(min: number, max: number, rng: () => number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

export function generateEquation(rng: () => number = Math.random): string {
  const ops = ['+', '-', '*', '/'] as const;

  for (let attempt = 0; attempt < 5000; attempt++) {
    const mode = rng();
    let candidate = '';

    if (mode < 0.62) {
      // Single operator: a op b = c
      const op = ops[Math.floor(rng() * ops.length)];
      let a = 0;
      let b = 0;
      let c = 0;
      if (op === '+') {
        a = randInt(1, 99, rng);
        b = randInt(1, 99, rng);
        c = a + b;
      } else if (op === '-') {
        a = randInt(10, 99, rng);
        b = randInt(1, a - 1, rng);
        c = a - b;
      } else if (op === '*') {
        a = randInt(2, 24, rng);
        b = randInt(2, 19, rng);
        c = a * b;
      } else {
        b = randInt(2, 12, rng);
        c = randInt(2, 30, rng);
        a = b * c;
      }
      candidate = `${a}${op}${b}=${c}`;
    } else {
      // Two operators: a op1 b op2 c = d
      const op1 = ops[Math.floor(rng() * 3)]; // + - *
      const op2 = ops[Math.floor(rng() * 3)];
      const a = randInt(1, 15, rng);
      const b = randInt(1, 12, rng);
      const c = randInt(1, 12, rng);
      const lhs = `${a}${op1}${b}${op2}${c}`;
      const val = evaluateArithmetic(lhs);
      if (val === null || val <= 0 || val > 999) continue;
      candidate = `${lhs}=${val}`;
    }

    if (candidate.length === 8 && validateEquation(candidate).valid) {
      return candidate;
    }
  }

  return '12+34=46';
}
