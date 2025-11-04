import { compare } from '../index';

describe('Deep Equality', () => {
  describe('deepEq', () => {
    it('should compare objects deeply', () => {
      const obj1 = { a: 1, b: { c: 2 } };
      const obj2 = { a: 1, b: { c: 2 } };
      const obj3 = { a: 1, b: { c: 3 } };

      expect(compare(obj1).deepEq(obj2)).toBe(true);
      expect(compare(obj1).deepEq(obj3)).toBe(false);
    });

    it('should compare arrays deeply', () => {
      const arr1 = [1, 2, [3, 4]];
      const arr2 = [1, 2, [3, 4]];
      const arr3 = [1, 2, [3, 5]];

      expect(compare(arr1).deepEq(arr2)).toBe(true);
      expect(compare(arr1).deepEq(arr3)).toBe(false);
    });

    it('should compare nested structures deeply', () => {
      const obj1 = {
        users: [
          { id: 1, name: 'Alice' },
          { id: 2, name: 'Bob' },
        ],
        config: { enabled: true },
      };
      const obj2 = {
        users: [
          { id: 1, name: 'Alice' },
          { id: 2, name: 'Bob' },
        ],
        config: { enabled: true },
      };

      expect(compare(obj1).deepEq(obj2)).toBe(true);
    });

    it('should return false for different object structures', () => {
      const obj1 = { a: 1, b: 2 };
      const obj2 = { a: 1, b: 2, c: 3 };

      expect(compare(obj1).deepEq(obj2)).toBe(false);
    });

    it('should handle null values', () => {
      expect(compare(null).deepEq(null)).toBe(true);
      expect(compare(null).deepEq(undefined)).toBe(false);
    });

    it('should handle primitives', () => {
      expect(compare(42).deepEq(42)).toBe(true);
      expect(compare('hello').deepEq('hello')).toBe(true);
      expect(compare(true).deepEq(true)).toBe(true);
    });

    it('should work with nested object paths', () => {
      const obj = {
        data: {
          nested: {
            value: { a: 1, b: 2 },
          },
        },
      };

      expect(compare(obj, 'data.nested.value').deepEq({ a: 1, b: 2 })).toBe(true);
      expect(compare(obj, 'data.nested.value').deepEq({ a: 1, b: 3 })).toBe(false);
    });
  });
});

