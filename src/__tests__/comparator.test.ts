import { Comparator } from '../comparator';

describe('Comparator', () => {
  const testObj = {
    data: {
      users: [
        { name: 'Alice', age: 30, active: true },
        { name: 'Bob', age: 25, active: false },
      ],
      config: {
        enabled: true,
        count: 42,
        tags: ['a', 'b', 'c'],
      },
    },
    value: 'test',
    number: 100,
    bool: true,
    nullValue: null,
    undefinedValue: undefined,
    emptyArray: [],
    array: [1, 2, 3],
    nested: {
      deep: {
        value: 'nested',
      },
    },
  };

  describe('getValue', () => {
    it('should return resolved value', () => {
      const comp = new Comparator(testObj, 'value');
      expect(comp.getValue()).toBe('test');
    });

    it('should return undefined for missing path', () => {
      const comp = new Comparator(testObj, 'missing.path');
      expect(comp.getValue()).toBeUndefined();
    });
  });

  describe('exists', () => {
    it('should return true for existing paths', () => {
      expect(new Comparator(testObj, 'value').exists()).toBe(true);
      expect(new Comparator(testObj, 'data.config.enabled').exists()).toBe(true);
      expect(new Comparator(testObj, 'data.users[0].name').exists()).toBe(true);
    });

    it('should return false for missing paths', () => {
      expect(new Comparator(testObj, 'missing.path').exists()).toBe(false);
      expect(new Comparator(testObj, 'data.users[10]').exists()).toBe(false);
    });

    it('should return true for null values', () => {
      expect(new Comparator(testObj, 'nullValue').exists()).toBe(true);
    });

    it('should return false for undefined values', () => {
      expect(new Comparator(testObj, 'undefinedValue').exists()).toBe(false);
    });
  });

  describe('eq', () => {
    it('should return true for equal values', () => {
      expect(new Comparator(testObj, 'value').eq('test')).toBe(true);
      expect(new Comparator(testObj, 'number').eq(100)).toBe(true);
      expect(new Comparator(testObj, 'bool').eq(true)).toBe(true);
    });

    it('should return false for unequal values', () => {
      expect(new Comparator(testObj, 'value').eq('wrong')).toBe(false);
      expect(new Comparator(testObj, 'number').eq(50)).toBe(false);
    });
  });

  describe('neq', () => {
    it('should return true for unequal values', () => {
      expect(new Comparator(testObj, 'value').neq('wrong')).toBe(true);
    });

    it('should return false for equal values', () => {
      expect(new Comparator(testObj, 'value').neq('test')).toBe(false);
    });
  });

  describe('type checks', () => {
    it('isString should work correctly', () => {
      expect(new Comparator(testObj, 'value').isString()).toBe(true);
      expect(new Comparator(testObj, 'number').isString()).toBe(false);
      expect(new Comparator(testObj, 'missing').isString()).toBe(false);
    });

    it('isNumber should work correctly', () => {
      expect(new Comparator(testObj, 'number').isNumber()).toBe(true);
      expect(new Comparator(testObj, 'value').isNumber()).toBe(false);
      expect(new Comparator(testObj, 'missing').isNumber()).toBe(false);
    });

    it('isBoolean should work correctly', () => {
      expect(new Comparator(testObj, 'bool').isBoolean()).toBe(true);
      expect(new Comparator(testObj, 'value').isBoolean()).toBe(false);
    });

    it('isArray should work correctly', () => {
      expect(new Comparator(testObj, 'array').isArray()).toBe(true);
      expect(new Comparator(testObj, 'value').isArray()).toBe(false);
    });

    it('isObject should work correctly', () => {
      expect(new Comparator(testObj, 'data').isObject()).toBe(true);
      expect(new Comparator(testObj, 'array').isObject()).toBe(false);
      expect(new Comparator(testObj, 'nullValue').isObject()).toBe(false);
    });
  });

  describe('null/undefined checks', () => {
    it('isNull should work correctly', () => {
      expect(new Comparator(testObj, 'nullValue').isNull()).toBe(true);
      expect(new Comparator(testObj, 'value').isNull()).toBe(false);
    });

    it('isUndefined should work correctly', () => {
      expect(new Comparator(testObj, 'undefinedValue').isUndefined()).toBe(true);
      expect(new Comparator(testObj, 'value').isUndefined()).toBe(false);
    });

    it('isNullOrUndefined should work correctly', () => {
      expect(new Comparator(testObj, 'nullValue').isNullOrUndefined()).toBe(true);
      expect(new Comparator(testObj, 'undefinedValue').isNullOrUndefined()).toBe(true);
      expect(new Comparator(testObj, 'value').isNullOrUndefined()).toBe(false);
    });
  });

  describe('truthy/falsy', () => {
    it('isTruthy should work correctly', () => {
      expect(new Comparator(testObj, 'bool').isTruthy()).toBe(true);
      expect(new Comparator(testObj, 'value').isTruthy()).toBe(true);
      expect(new Comparator(testObj, 'number').isTruthy()).toBe(true);
      expect(new Comparator(testObj, 'nullValue').isTruthy()).toBe(false);
      expect(new Comparator(testObj, 'undefinedValue').isTruthy()).toBe(false);
    });

    it('isFalsy should work correctly', () => {
      expect(new Comparator(testObj, 'nullValue').isFalsy()).toBe(true);
      expect(new Comparator(testObj, 'undefinedValue').isFalsy()).toBe(true);
      expect(new Comparator(testObj, 'bool').isFalsy()).toBe(false);
    });
  });

  describe('numeric comparisons', () => {
    it('gt should work correctly', () => {
      expect(new Comparator(testObj, 'number').gt(50)).toBe(true);
      expect(new Comparator(testObj, 'number').gt(100)).toBe(false);
      expect(new Comparator(testObj, 'number').gt(150)).toBe(false);
      expect(new Comparator(testObj, 'value').gt(10)).toBe(false);
    });

    it('gte should work correctly', () => {
      expect(new Comparator(testObj, 'number').gte(100)).toBe(true);
      expect(new Comparator(testObj, 'number').gte(50)).toBe(true);
      expect(new Comparator(testObj, 'number').gte(150)).toBe(false);
    });

    it('lt should work correctly', () => {
      expect(new Comparator(testObj, 'number').lt(150)).toBe(true);
      expect(new Comparator(testObj, 'number').lt(100)).toBe(false);
      expect(new Comparator(testObj, 'number').lt(50)).toBe(false);
    });

    it('lte should work correctly', () => {
      expect(new Comparator(testObj, 'number').lte(100)).toBe(true);
      expect(new Comparator(testObj, 'number').lte(150)).toBe(true);
      expect(new Comparator(testObj, 'number').lte(50)).toBe(false);
    });

    it('between should work correctly', () => {
      expect(new Comparator(testObj, 'number').between(50, 150)).toBe(true);
      expect(new Comparator(testObj, 'number').between(100, 100)).toBe(true);
      expect(new Comparator(testObj, 'number').between(150, 200)).toBe(false);
    });
  });

  describe('string operations', () => {
    it('matches should work correctly', () => {
      expect(new Comparator(testObj, 'value').matches(/^test$/)).toBe(true);
      expect(new Comparator(testObj, 'value').matches(/^wrong$/)).toBe(false);
      expect(new Comparator(testObj, 'value').matches('test')).toBe(true);
      expect(new Comparator(testObj, 'number').matches(/./)).toBe(false);
    });

    it('startsWith should work correctly', () => {
      expect(new Comparator(testObj, 'value').startsWith('te')).toBe(true);
      expect(new Comparator(testObj, 'value').startsWith('wrong')).toBe(false);
      expect(new Comparator(testObj, 'number').startsWith('1')).toBe(false);
    });

    it('endsWith should work correctly', () => {
      expect(new Comparator(testObj, 'value').endsWith('st')).toBe(true);
      expect(new Comparator(testObj, 'value').endsWith('wrong')).toBe(false);
    });

    it('contains should work correctly', () => {
      expect(new Comparator(testObj, 'value').contains('es')).toBe(true);
      expect(new Comparator(testObj, 'value').contains('wrong')).toBe(false);
    });
  });

  describe('array operations', () => {
    it('includes should work correctly', () => {
      expect(new Comparator(testObj, 'array').includes(2)).toBe(true);
      expect(new Comparator(testObj, 'array').includes(10)).toBe(false);
      expect(new Comparator(testObj, 'value').includes('a')).toBe(false);
    });

    it('lengthGt should work correctly', () => {
      expect(new Comparator(testObj, 'array').lengthGt(2)).toBe(true);
      expect(new Comparator(testObj, 'array').lengthGt(5)).toBe(false);
      expect(new Comparator(testObj, 'value').lengthGt(2)).toBe(true);
    });

    it('lengthLt should work correctly', () => {
      expect(new Comparator(testObj, 'array').lengthLt(5)).toBe(true);
      expect(new Comparator(testObj, 'array').lengthLt(2)).toBe(false);
    });

    it('lengthEq should work correctly', () => {
      expect(new Comparator(testObj, 'array').lengthEq(3)).toBe(true);
      expect(new Comparator(testObj, 'array').lengthEq(5)).toBe(false);
      expect(new Comparator(testObj, 'value').lengthEq(4)).toBe(true);
    });
  });

  describe('object operations', () => {
    it('hasProperty should work correctly', () => {
      expect(new Comparator(testObj, 'data').hasProperty('users')).toBe(true);
      expect(new Comparator(testObj, 'data').hasProperty('missing')).toBe(false);
      expect(new Comparator(testObj, 'value').hasProperty('any')).toBe(false);
    });

    it('hasAllProperties should work correctly', () => {
      expect(
        new Comparator(testObj, 'data').hasAllProperties('users', 'config')
      ).toBe(true);
      expect(
        new Comparator(testObj, 'data').hasAllProperties('users', 'missing')
      ).toBe(false);
    });

    it('hasAnyProperty should work correctly', () => {
      expect(
        new Comparator(testObj, 'data').hasAnyProperty('users', 'missing')
      ).toBe(true);
      expect(
        new Comparator(testObj, 'data').hasAnyProperty('missing1', 'missing2')
      ).toBe(false);
    });
  });

  describe('custom validation', () => {
    it('validate should work correctly', () => {
      expect(
        new Comparator(testObj, 'number').validate((v) => v > 50)
      ).toBe(true);
      expect(
        new Comparator(testObj, 'number').validate((v) => v < 50)
      ).toBe(false);
      expect(
        new Comparator(testObj, 'missing').validate((v) => v === undefined)
      ).toBe(true);
    });

    it('validate should handle errors gracefully', () => {
      expect(
        new Comparator(testObj, 'value').validate(() => {
          throw new Error('test');
        })
      ).toBe(false);
    });
  });

  describe('oneOf/notOneOf', () => {
    it('oneOf should work correctly', () => {
      expect(new Comparator(testObj, 'value').oneOf('test', 'other')).toBe(true);
      expect(new Comparator(testObj, 'value').oneOf('wrong', 'other')).toBe(false);
    });

    it('notOneOf should work correctly', () => {
      expect(new Comparator(testObj, 'value').notOneOf('wrong', 'other')).toBe(true);
      expect(new Comparator(testObj, 'value').notOneOf('test', 'other')).toBe(false);
    });
  });

  describe('default values', () => {
    it('should use default value when path is missing', () => {
      const comp = new Comparator(testObj, 'missing.path', { defaultValue: 'default' });
      expect(comp.getValue()).toBe('default');
      expect(comp.exists()).toBe(false);
    });
  });
});

