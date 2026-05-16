import { sum } from './sum';

describe('sum', () => {
  describe('happy path', () => {
    it('returns the sum of two positive integers', () => {
      // Fluxo ideal: soma de dois inteiros positivos
      expect(sum(2, 3)).toBe(5);
    });

    it('returns the sum of two negative integers', () => {
      // Soma correta quando ambos os operandos são negativos
      expect(sum(-4, -6)).toBe(-10);
    });

    it('returns zero when operands are additive inverses', () => {
      // Números opostos devem cancelar e resultar em zero
      expect(sum(15, -15)).toBe(0);
    });

    it('returns a precise result for decimal operands', () => {
      // Evita falha por imprecisão de ponto flutuante com toBeCloseTo
      expect(sum(0.1, 0.2)).toBeCloseTo(0.3, 10);
    });
  });

  describe('edge cases', () => {
    it('returns the non-zero operand when the other is zero', () => {
      // Propriedade identidade: somar zero não altera o outro valor
      expect(sum(0, 99)).toBe(99);
      expect(sum(-12, 0)).toBe(-12);
    });

    it('returns zero when both operands are zero', () => {
      // Caso limite com ambos os valores iguais a zero
      expect(sum(0, 0)).toBe(0);
    });

    it('returns NaN when any operand is NaN', () => {
      // Entrada inválida deve propagar NaN, não lançar exceção
      expect(sum(Number.NaN, 5)).toBeNaN();
      expect(sum(5, Number.NaN)).toBeNaN();
      expect(sum(Number.NaN, Number.NaN)).toBeNaN();
    });

    it('returns Infinity when adding values that overflow to Infinity', () => {
      // Comportamento nativo do JavaScript para overflow numérico
      const huge = Number.MAX_VALUE;
      expect(sum(huge, huge)).toBe(Infinity);
    });

    it('handles Number.MAX_SAFE_INTEGER without losing the operand identity', () => {
      // Garante que o maior inteiro seguro permanece estável ao somar zero
      const maxSafe = Number.MAX_SAFE_INTEGER;
      expect(sum(maxSafe, 0)).toBe(maxSafe);
    });
  });
});
