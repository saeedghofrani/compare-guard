import { compare, all, any } from '../index';

describe('Simple Value Comparisons', () => {
  describe('String comparisons', () => {
    it('should compare strings directly', () => {
      expect(compare('hello').eq('hello')).toBe(true);
      expect(compare('hello').eq('world')).toBe(false);
      expect(compare('hello').neq('world')).toBe(true);
    });

    it('should check string types', () => {
      expect(compare('text').isString()).toBe(true);
      expect(compare(123).isString()).toBe(false);
      expect(compare(null).isString()).toBe(false);
    });

    it('should check string operations', () => {
      expect(compare('hello world').startsWith('hello')).toBe(true);
      expect(compare('hello world').endsWith('world')).toBe(true);
      expect(compare('hello world').contains('world')).toBe(true);
      expect(compare('test@example.com').matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)).toBe(true);
    });

    it('should check string length', () => {
      expect(compare('hello').lengthEq(5)).toBe(true);
      expect(compare('hello').lengthGt(3)).toBe(true);
      expect(compare('hello').lengthLt(10)).toBe(true);
    });
  });

  describe('Number comparisons', () => {
    it('should compare numbers directly', () => {
      expect(compare(42).eq(42)).toBe(true);
      expect(compare(42).eq(10)).toBe(false);
      expect(compare(42).neq(10)).toBe(true);
    });

    it('should check number types', () => {
      expect(compare(42).isNumber()).toBe(true);
      expect(compare('42').isNumber()).toBe(false);
      expect(compare(NaN).isNumber()).toBe(false);
    });

    it('should perform numeric comparisons', () => {
      expect(compare(42).gt(10)).toBe(true);
      expect(compare(42).gte(42)).toBe(true);
      expect(compare(42).lt(100)).toBe(true);
      expect(compare(42).lte(42)).toBe(true);
      expect(compare(42).between(10, 100)).toBe(true);
    });

    it('should handle edge cases', () => {
      expect(compare(0).isNumber()).toBe(true);
      expect(compare(0).gt(-1)).toBe(true);
      expect(compare(-5).lt(0)).toBe(true);
      expect(compare(3.14).isNumber()).toBe(true);
    });
  });

  describe('Boolean comparisons', () => {
    it('should compare booleans directly', () => {
      expect(compare(true).eq(true)).toBe(true);
      expect(compare(false).eq(false)).toBe(true);
      expect(compare(true).eq(false)).toBe(false);
    });

    it('should check boolean types', () => {
      expect(compare(true).isBoolean()).toBe(true);
      expect(compare(false).isBoolean()).toBe(true);
      expect(compare(1).isBoolean()).toBe(false);
    });

    it('should check truthiness', () => {
      expect(compare(true).isTruthy()).toBe(true);
      expect(compare(false).isFalsy()).toBe(true);
      expect(compare(1).isTruthy()).toBe(true);
      expect(compare(0).isFalsy()).toBe(true);
    });
  });

  describe('Array comparisons', () => {
    it('should check array types', () => {
      expect(compare([1, 2, 3]).isArray()).toBe(true);
      expect(compare([]).isArray()).toBe(true);
      expect(compare('not array').isArray()).toBe(false);
    });

    it('should check array operations', () => {
      expect(compare([1, 2, 3]).includes(2)).toBe(true);
      expect(compare([1, 2, 3]).includes(10)).toBe(false);
      expect(compare([1, 2, 3]).lengthEq(3)).toBe(true);
      expect(compare([1, 2, 3]).lengthGt(2)).toBe(true);
    });
  });

  describe('Null and undefined', () => {
    it('should handle null', () => {
      expect(compare(null).isNull()).toBe(true);
      expect(compare(null).isUndefined()).toBe(false);
      expect(compare(null).isNullOrUndefined()).toBe(true);
      expect(compare(null).exists()).toBe(true);
    });

    it('should handle undefined', () => {
      expect(compare(undefined).isUndefined()).toBe(true);
      expect(compare(undefined).isNull()).toBe(false);
      expect(compare(undefined).isNullOrUndefined()).toBe(true);
      expect(compare(undefined).exists()).toBe(false);
    });
  });

  describe('Object comparisons', () => {
    it('should check object types', () => {
      expect(compare({}).isObject()).toBe(true);
      expect(compare({ a: 1 }).isObject()).toBe(true);
      expect(compare([]).isObject()).toBe(false);
      expect(compare(null).isObject()).toBe(false);
    });

    it('should check object properties', () => {
      const obj = { name: 'test', age: 30 };
      expect(compare(obj).hasProperty('name')).toBe(true);
      expect(compare(obj).hasProperty('missing')).toBe(false);
      expect(compare(obj).hasAllProperties('name', 'age')).toBe(true);
      expect(compare(obj).hasAnyProperty('name', 'missing')).toBe(true);
    });
  });

  describe('OneOf / NotOneOf', () => {
    it('should check oneOf', () => {
      expect(compare('red').oneOf('red', 'blue', 'green')).toBe(true);
      expect(compare('yellow').oneOf('red', 'blue', 'green')).toBe(false);
      expect(compare(5).oneOf(1, 2, 3, 4, 5)).toBe(true);
    });

    it('should check notOneOf', () => {
      expect(compare('yellow').notOneOf('red', 'blue', 'green')).toBe(true);
      expect(compare('red').notOneOf('red', 'blue', 'green')).toBe(false);
    });
  });

  describe('Custom validation', () => {
    it('should support custom validators', () => {
      expect(compare(42).validate((v) => v > 0 && v < 100)).toBe(true);
      expect(compare('hello').validate((v) => v.length > 3)).toBe(true);
      expect(compare([1, 2, 3]).validate((v) => Array.isArray(v) && v.length > 0)).toBe(true);
    });
  });

  describe('Multiple conditions with simple values', () => {
    it('should work with all()', () => {
      expect(
        all([
          compare('hello').isString(),
          compare('hello').lengthGt(3),
          compare(42).isNumber(),
          compare(42).gt(10),
        ])
      ).toBe(true);
    });

    it('should work with any()', () => {
      expect(
        any([
          compare('hello').eq('wrong'),
          compare(42).gt(100),
          compare(true).isTruthy(),
        ])
      ).toBe(true);

      expect(
        any([
          compare('hello').eq('wrong'),
          compare(42).gt(100),
          compare(false).isTruthy(),
        ])
      ).toBe(false);
    });
  });

  describe('Real-world examples', () => {
    it('should validate email format', () => {
      const email = 'user@example.com';
      const isValid = all([
        compare(email).isString(),
        compare(email).matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/),
        compare(email).lengthGt(5),
      ]);
      expect(isValid).toBe(true);
    });

    it('should validate age', () => {
      const age = 25;
      const isValid = all([
        compare(age).isNumber(),
        compare(age).gte(18),
        compare(age).lte(120),
      ]);
      expect(isValid).toBe(true);
    });

    it('should validate password strength', () => {
      const password = 'SecurePass123!';
      const isValid = all([
        compare(password).isString(),
        compare(password).lengthGt(8),
        compare(password).matches(/[A-Z]/), // Has uppercase
        compare(password).matches(/[a-z]/), // Has lowercase
        compare(password).matches(/[0-9]/), // Has number
      ]);
      expect(isValid).toBe(true);
    });

    it('should validate status values', () => {
      const status = 'active';
      const isValid = compare(status).oneOf('active', 'inactive', 'pending');
      expect(isValid).toBe(true);
    });
  });
});

