import { compare, all, any, none } from '../index';

describe('Main API', () => {
  const testObj1 = {
    user: {
      name: 'Alice',
      age: 30,
      active: true,
    },
  };

  const testObj2 = {
    count: 100,
    enabled: true,
  };

  describe('compare', () => {
    it('should create a Comparator instance', () => {
      const result = compare(testObj1, 'user.name');
      expect(result).toBeDefined();
      expect(result.eq('Alice')).toBe(true);
    });

    it('should work with array paths', () => {
      const obj = { data: { items: ['a', 'b', 'c'] } };
      expect(compare(obj, ['data', 'items', 0]).eq('a')).toBe(true);
    });

    it('should work with bracket notation', () => {
      const obj = { users: [{ name: 'Bob' }] };
      expect(compare(obj, 'users[0].name').eq('Bob')).toBe(true);
    });
  });

  describe('all', () => {
    it('should return true when all conditions pass', () => {
      expect(
        all([
          compare(testObj1, 'user.name').eq('Alice'),
          compare(testObj1, 'user.age').gt(20),
          compare(testObj1, 'user.active').isTruthy(),
        ])
      ).toBe(true);
    });

    it('should return false when any condition fails', () => {
      expect(
        all([
          compare(testObj1, 'user.name').eq('Alice'),
          compare(testObj1, 'user.age').gt(100),
          compare(testObj1, 'user.active').isTruthy(),
        ])
      ).toBe(false);
    });

    it('should return true for empty array', () => {
      expect(all([])).toBe(true);
    });

    it('should work with multiple objects', () => {
      expect(
        all([
          compare(testObj1, 'user.name').isString(),
          compare(testObj2, 'count').isNumber(),
          compare(testObj2, 'enabled').isBoolean(),
        ])
      ).toBe(true);
    });
  });

  describe('any', () => {
    it('should return true when any condition passes', () => {
      expect(
        any([
          compare(testObj1, 'user.name').eq('Wrong'),
          compare(testObj1, 'user.age').gt(20),
          compare(testObj1, 'user.active').eq(false),
        ])
      ).toBe(true);
    });

    it('should return false when all conditions fail', () => {
      expect(
        any([
          compare(testObj1, 'user.name').eq('Wrong'),
          compare(testObj1, 'user.age').gt(100),
          compare(testObj1, 'user.active').eq(false),
        ])
      ).toBe(false);
    });

    it('should return false for empty array', () => {
      expect(any([])).toBe(false);
    });
  });

  describe('none', () => {
    it('should return true when no conditions pass', () => {
      expect(
        none([
          compare(testObj1, 'user.name').eq('Wrong'),
          compare(testObj1, 'user.age').gt(100),
        ])
      ).toBe(true);
    });

    it('should return false when any condition passes', () => {
      expect(
        none([
          compare(testObj1, 'user.name').eq('Alice'),
          compare(testObj1, 'user.age').gt(100),
        ])
      ).toBe(false);
    });
  });

  describe('real-world scenarios', () => {
    it('should handle form validation', () => {
      const user = {
        profile: {
          email: 'user@example.com',
          age: 25,
        },
        consent: true,
      };

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      const isValid = all([
        compare(user, 'profile.email').isString(),
        compare(user, 'profile.email').matches(emailRegex),
        compare(user, 'profile.age').isNumber(),
        compare(user, 'profile.age').gte(18),
        compare(user, 'consent').isTruthy(),
      ]);

      expect(isValid).toBe(true);
    });

    it('should handle API response validation', () => {
      const response = {
        data: {
          users: [{ active: true, name: 'Alice' }],
        },
      };

      const canProceed = compare(response, 'data.users[0].active').eq(true);
      expect(canProceed).toBe(true);

      const hasName = compare(response, 'data.users[0].name').exists();
      expect(hasName).toBe(true);
    });

    it('should handle missing data gracefully', () => {
      const response = {
        data: {},
      };

      expect(compare(response, 'data.users[0].active').exists()).toBe(false);
      expect(compare(response, 'data.users[0].active').eq(true)).toBe(false);
      expect(compare(response, 'data.users[0].active').isBoolean()).toBe(false);
    });
  });
});

