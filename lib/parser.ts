/**
 * parser.ts — Regex → Postfix (Shunting-Yard Algorithm)
 *
 * This module handles:
 * 1. Inserting explicit concatenation operators ('·') into a regex string
 * 2. Converting infix regex notation to postfix using the Shunting-Yard algorithm
 *
 * Operator precedence (highest → lowest):
 *   * (Kleene star)  — unary, highest
 *   · (concatenation) — binary
 *   | (union/alternation) — binary, lowest
 */

/**
 * Insert explicit concatenation operators ('·') between adjacent tokens
 * that imply concatenation.
 *
 * Examples:
 *   "ab"     → "a·b"
 *   "a(b"    → "a·(b"
 *   ")a"     → ")·a"
 *   "a*b"    → "a*·b"
 *   "(a|b)*abb" → "(a|b)*·a·b·b"
 *
 * @param regex - The input regular expression string
 * @returns The regex with explicit '·' concatenation operators inserted
 */
export function insertExplicitConcat(regex: string): string {
  // TODO: Implement this
  // Walk through the regex character by character.
  // Insert '·' between two characters when:
  //   - char is a letter/digit AND prev was a letter/digit, '*', ')', or '+'
  //   - char is '(' AND prev was a letter/digit, '*', ')', or '+'
  throw new Error('Not implemented: insertExplicitConcat');
}

/**
 * Convert an infix regex (with explicit concatenation) to postfix notation
 * using the Shunting-Yard algorithm.
 *
 * Uses operator precedence:
 *   '*' = 3 (highest)
 *   '·' = 2
 *   '|' = 1 (lowest)
 *
 * Examples:
 *   "a·b"         → "ab·"
 *   "a|b"         → "ab|"
 *   "(a|b)*·a·b·b" → "ab|*a·b·b·"
 *
 * @param regex - A regex string with explicit concatenation operators
 * @returns The postfix representation of the regex
 */
export function toPostfix(regex: string): string {
  // TODO: Implement Shunting-Yard algorithm
  // 1. Create an output queue and operator stack
  // 2. For each character:
  //    - If operand (letter/digit): push to output
  //    - If '(': push to operator stack
  //    - If ')': pop operators to output until '(' is found
  //    - If operator: pop higher-precedence operators, then push current
  // 3. Pop remaining operators to output
  throw new Error('Not implemented: toPostfix');
}

/**
 * Full pipeline: raw regex → postfix notation
 * Convenience function that calls insertExplicitConcat then toPostfix.
 */
export function regexToPostfix(regex: string): string {
  const withConcat = insertExplicitConcat(regex);
  return toPostfix(withConcat);
}
