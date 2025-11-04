import { resolvePath, normalizePath } from '../path-resolver';

describe('PathResolver', () => {
  describe('normalizePath', () => {
    it('should return array as-is', () => {
      expect(normalizePath(['a', 'b', 'c'])).toEqual(['a', 'b', 'c']);
      expect(normalizePath(['data', 0, 'name'])).toEqual(['data', 0, 'name']);
    });

    it('should parse dot notation', () => {
      expect(normalizePath('a.b.c')).toEqual(['a', 'b', 'c']);
    });

    it('should parse bracket notation', () => {
      expect(normalizePath('data[0].name')).toEqual(['data', 0, 'name']);
      expect(normalizePath('users[1].profile.email')).toEqual([
        'users',
        1,
        'profile',
        'email',
      ]);
    });

    it('should handle mixed notation', () => {
      expect(normalizePath('data.items[0].value')).toEqual([
        'data',
        'items',
        0,
        'value',
      ]);
    });

    it('should handle empty string', () => {
      expect(normalizePath('')).toEqual([]);
    });
  });

  describe('resolvePath', () => {
    const testObj = {
      data: {
        users: [
          { name: 'Alice', age: 30 },
          { name: 'Bob', age: 25 },
        ],
        config: {
          enabled: true,
          count: 42,
        },
      },
      value: 'test',
    };

    it('should resolve simple paths', () => {
      expect(resolvePath(testObj, 'value')).toBe('test');
      expect(resolvePath(testObj, 'data.config.enabled')).toBe(true);
    });

    it('should resolve array paths', () => {
      expect(resolvePath(testObj, ['data', 'users', 0, 'name'])).toBe('Alice');
      expect(resolvePath(testObj, 'data.users[1].age')).toBe(25);
    });

    it('should return undefined for missing paths', () => {
      expect(resolvePath(testObj, 'missing.path')).toBeUndefined();
      expect(resolvePath(testObj, 'data.users[5]')).toBeUndefined();
      expect(resolvePath(testObj, 'data.missing.prop')).toBeUndefined();
    });

    it('should return default value for missing paths', () => {
      expect(resolvePath(testObj, 'missing.path', 'default')).toBe('default');
      expect(resolvePath(testObj, 'data.users[5]', null)).toBeNull();
    });

    it('should handle null object', () => {
      expect(resolvePath(null, 'any.path')).toBeUndefined();
      expect(resolvePath(null, 'any.path', 'default')).toBe('default');
    });

    it('should handle undefined object', () => {
      expect(resolvePath(undefined, 'any.path')).toBeUndefined();
    });

    it('should handle empty path', () => {
      expect(resolvePath(testObj, '')).toBe(testObj);
      expect(resolvePath(testObj, [])).toBe(testObj);
    });

    it('should handle null values in path', () => {
      const obj = { a: null, b: { c: null } };
      expect(resolvePath(obj, 'a')).toBeNull();
      expect(resolvePath(obj, 'b.c')).toBeNull();
      expect(resolvePath(obj, 'b.c.d')).toBeUndefined();
    });

    it('should handle array index out of bounds', () => {
      const obj = { arr: [1, 2, 3] };
      expect(resolvePath(obj, 'arr[10]')).toBeUndefined();
      expect(resolvePath(obj, 'arr[-1]')).toBeUndefined();
    });

    it('should handle non-array access with numeric index', () => {
      const obj = { data: 'not-array' };
      expect(resolvePath(obj, 'data[0]')).toBeUndefined();
    });
  });
});

