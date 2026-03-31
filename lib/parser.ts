/**
 * parser.ts — Regex → Postfix (Shunting-Yard Algorithm)
 *
 * This module handles:
 * 1. Inserting explicit concatenation operators ('·') into a regex string
 * 2. Converting infix regex notation to postfix using the Shunting-Yard algorithm
 *
 * Operator precedence (highest → lowest):
 *   * (Kleene star)  — unary, highest
 *   + (one or more)  — unary
 *   ? (zero or one)  — unary
 *   · (concatenation) — binary
 *   | (union/alternation) — binary, lowest
 *
 * Supported syntax:
 *   - Literal characters: a-z, A-Z, 0-9
 *   - Union: |
 *   - Kleene star: *
 *   - One or more: +
 *   - Optional: ?
 *   - Grouping: ( )
 *   - Concatenation is implicit (inserted automatically)
 */

const OPERATORS = new Set(['|', '·', '*', '+', '?']);

/** Operator precedence map */
function precedence(op: string): number {
  switch (op) {
    case '|': return 1;
    case '·': return 2;
    case '*': return 3;
    case '+': return 3;
    case '?': return 3;
    default:  return 0;
  }
}

/** Check if a character is a literal operand */
function isOperand(ch: string): boolean {
  return !OPERATORS.has(ch) && ch !== '(' && ch !== ')';
}

/**
 * Validate that a regex string has balanced parentheses and valid structure.
 */
export function validateRegex(regex: string): { valid: boolean; error?: string } {
  if (!regex || regex.trim().length === 0) {
    return { valid: false, error: 'Regex cannot be empty' };
  }

  let depth = 0;
  for (let i = 0; i < regex.length; i++) {
    const ch = regex[i];
    if (ch === '(') {
      depth++;
    } else if (ch === ')') {
      depth--;
      if (depth < 0) {
        return { valid: false, error: `Unmatched ')' at position ${i}` };
      }
    }
  }

  if (depth !== 0) {
    return { valid: false, error: `Unmatched '(' — ${depth} unclosed group(s)` };
  }

  // Check for empty groups
  if (regex.includes('()')) {
    return { valid: false, error: 'Empty group () is not allowed' };
  }

  // Check for leading/trailing operators
  const first = regex[0];
  if (first === '|' || first === '*' || first === '+' || first === '?') {
    return { valid: false, error: `Regex cannot start with operator '${first}'` };
  }

  return { valid: true };
}

/**
 * Insert explicit concatenation operators ('·') between adjacent tokens
 * that imply concatenation.
 *
 * A '·' is inserted between two adjacent tokens when:
 *   - Previous is operand/*//*+/?/)  AND  Current is operand/(
 *
 * Examples:
 *   "ab"        → "a·b"
 *   "a(b"       → "a·(b"
 *   ")a"        → ")·a"
 *   "a*b"       → "a*·b"
 *   "(a|b)*abb" → "(a|b)*·a·b·b"
 */
export function insertExplicitConcat(regex: string): string {
  let result = '';

  for (let i = 0; i < regex.length; i++) {
    const current = regex[i];
    result += current;

    // Don't add anything after the last character
    if (i + 1 >= regex.length) continue;

    const next = regex[i + 1];

    // Cases where we need to insert '·':
    // After: operand, *, +, ?, )
    // Before: operand, (
    const afterConcat =
      isOperand(current) || current === '*' || current === '+' || current === '?' || current === ')';
    const beforeConcat = isOperand(next) || next === '(';

    if (afterConcat && beforeConcat) {
      result += '·';
    }
  }

  return result;
}

/**
 * Convert an infix regex (with explicit concatenation) to postfix notation
 * using the Shunting-Yard algorithm.
 *
 * Algorithm:
 *   1. Scan each token left to right
 *   2. If operand → push to output
 *   3. If '(' → push to operator stack
 *   4. If ')' → pop operators to output until '(' is found
 *   5. If operator → pop higher-or-equal precedence operators to output,
 *      then push current operator (note: unary ops are right-associative)
 *   6. After all tokens: pop remaining operators to output
 */
export function toPostfix(regex: string): string {
  let output = '';
  const operatorStack: string[] = [];

  for (const token of regex) {
    if (isOperand(token)) {
      // Operand: straight to output
      output += token;
    } else if (token === '(') {
      // Left paren: push to stack
      operatorStack.push(token);
    } else if (token === ')') {
      // Right paren: pop until matching '('
      while (operatorStack.length > 0 && operatorStack[operatorStack.length - 1] !== '(') {
        output += operatorStack.pop();
      }
      operatorStack.pop(); // Remove the '('
    } else if (OPERATORS.has(token)) {
      // Operator: handle precedence
      // Unary operators (*, +, ?) are right-associative, so we use strict >
      // Binary operators (·, |) are left-associative, so we use >=
      const isUnary = token === '*' || token === '+' || token === '?';

      while (
        operatorStack.length > 0 &&
        operatorStack[operatorStack.length - 1] !== '(' &&
        (isUnary
          ? precedence(operatorStack[operatorStack.length - 1]) > precedence(token)
          : precedence(operatorStack[operatorStack.length - 1]) >= precedence(token))
      ) {
        output += operatorStack.pop();
      }
      operatorStack.push(token);
    }
  }

  // Pop remaining operators
  while (operatorStack.length > 0) {
    output += operatorStack.pop();
  }

  return output;
}

/**
 * Full pipeline: raw regex → postfix notation
 * Convenience function that validates, inserts concat operators, then converts to postfix.
 */
export function regexToPostfix(rawRegex: string): string {
  // Pre-process: 
  // 1. Convert ' + ' (with spaces) to '|' since in formal languages, a + b often means union.
  // 2. Remove all whitespace so it's not treated as literal characters.
  const regex = rawRegex.replace(/\s+\+\s+/g, '|').replace(/\s+/g, '');

  const validation = validateRegex(regex);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const withConcat = insertExplicitConcat(regex);
  return toPostfix(withConcat);
}
