import { compare, resolvePath, normalizePath } from '../index';

describe('Security Features', () => {
  describe('Prototype Pollution Protection', () => {
    it('should block access to __proto__ property', () => {
      const obj = { data: 'value' };
      // __proto__ exists on all objects via prototype chain, but we block it
      expect(compare(obj, '__proto__').exists()).toBe(false);
      expect(compare(obj, 'data.__proto__').exists()).toBe(false);
      expect(resolvePath(obj, '__proto__')).toBeUndefined();
      
      // Even if __proto__ is an own property, we still block it for security
      const objWithOwnProto = Object.create(null);
      objWithOwnProto.__proto__ = 'test';
      expect(compare(objWithOwnProto, '__proto__').exists()).toBe(false);
    });

    it('should block access to constructor property', () => {
      const obj = { data: 'value' };
      // constructor exists on all objects via prototype chain, but we block it
      expect(compare(obj, 'constructor').exists()).toBe(false);
      expect(compare(obj, 'data.constructor').exists()).toBe(false);
      expect(resolvePath(obj, 'constructor')).toBeUndefined();
      
      // Even if constructor is an own property, we still block it for security
      const objWithOwnConstructor = { constructor: 'test' };
      expect(compare(objWithOwnConstructor, 'constructor').exists()).toBe(false);
    });

    it('should block access to prototype property', () => {
      const obj = { data: 'value' };
      // prototype exists on function objects, but we block it
      expect(compare(obj, 'prototype').exists()).toBe(false);
      expect(compare(obj, 'data.prototype').exists()).toBe(false);
      expect(resolvePath(obj, 'prototype')).toBeUndefined();
      
      // Even if prototype is an own property, we still block it for security
      const objWithOwnPrototype = { prototype: 'test' };
      expect(compare(objWithOwnPrototype, 'prototype').exists()).toBe(false);
    });

    it('should block dangerous properties in array paths', () => {
      const obj = { data: 'value' };
      expect(resolvePath(obj, ['__proto__'])).toBeUndefined();
      expect(resolvePath(obj, ['constructor'])).toBeUndefined();
      expect(resolvePath(obj, ['prototype'])).toBeUndefined();
    });

    it('should allow safe numeric indices', () => {
      const obj = { arr: [1, 2, 3] };
      expect(compare(obj, 'arr[0]').eq(1)).toBe(true);
      expect(compare(obj, 'arr[1]').eq(2)).toBe(true);
    });
  });

  describe('Input Validation', () => {
    it('should throw error for too long path strings', () => {
      const longPath = 'a'.repeat(10001);
      expect(() => normalizePath(longPath)).toThrow('Path string too long');
    });

    it('should throw error for too deep paths', () => {
      const deepPath = Array(101).fill('a');
      expect(() => normalizePath(deepPath)).toThrow('Path depth too deep');
    });

    it('should throw error for invalid path types', () => {
      expect(() => normalizePath(null as any)).toThrow();
      expect(() => normalizePath(123 as any)).toThrow();
      expect(() => normalizePath({} as any)).toThrow();
    });

    it('should handle reasonable path lengths', () => {
      const reasonablePath = 'a.'.repeat(50) + 'b';
      expect(() => normalizePath(reasonablePath)).not.toThrow();
    });

    it('should handle reasonable path depths', () => {
      const reasonablePath = Array(50).fill('a');
      expect(() => normalizePath(reasonablePath)).not.toThrow();
    });
  });

  describe('Safe Property Access', () => {
    it('should use hasOwnProperty for safe access', () => {
      const obj = Object.create({ inherited: 'value' });
      obj.own = 'value';
      
      // Should access own property
      expect(compare(obj, 'own').exists()).toBe(true);
      
      // Should not access inherited property (hasOwnProperty check)
      expect(compare(obj, 'inherited').exists()).toBe(false);
    });

    it('should not allow prototype pollution via nested paths', () => {
      const obj = { data: { value: 'test' } };
      
      // Try to access prototype through nested path
      expect(compare(obj, 'data.__proto__').exists()).toBe(false);
      expect(compare(obj, 'data.constructor').exists()).toBe(false);
      expect(compare(obj, 'data.prototype').exists()).toBe(false);
    });
  });

  describe('Edge Cases', () => {
    it('should handle objects with null prototype', () => {
      const obj = Object.create(null);
      obj.data = 'value';
      
      expect(compare(obj, 'data').exists()).toBe(true);
      expect(compare(obj, 'missing').exists()).toBe(false);
    });

    it('should handle arrays with prototype pollution attempts', () => {
      const arr = [1, 2, 3];
      expect(compare(arr, '__proto__').exists()).toBe(false);
      expect(compare(arr, 'constructor').exists()).toBe(false);
    });

    it('should block paths containing dangerous properties', () => {
      // Paths with dangerous properties should be completely blocked (empty array)
      const segments = normalizePath(['safe', '__proto__', 'other']);
      expect(segments).toEqual([]); // Blocked for security
      
      // Safe paths should work normally
      const safeSegments = normalizePath(['safe', 'other']);
      expect(safeSegments).toEqual(['safe', 'other']);
    });
  });
});

