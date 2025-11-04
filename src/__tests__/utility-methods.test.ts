import { compare } from '../index';

describe('Utility Methods', () => {
  describe('isEmpty / isNotEmpty', () => {
    it('should check empty strings', () => {
      expect(compare('').isEmpty()).toBe(true);
      expect(compare('text').isEmpty()).toBe(false);
      expect(compare('').isNotEmpty()).toBe(false);
      expect(compare('text').isNotEmpty()).toBe(true);
    });

    it('should check empty arrays', () => {
      expect(compare([]).isEmpty()).toBe(true);
      expect(compare([1, 2]).isEmpty()).toBe(false);
    });

    it('should check empty objects', () => {
      expect(compare({}).isEmpty()).toBe(true);
      expect(compare({ a: 1 }).isEmpty()).toBe(false);
    });

    it('should check null and undefined', () => {
      expect(compare(null).isEmpty()).toBe(true);
      expect(compare(undefined).isEmpty()).toBe(true);
    });
  });

  describe('Number utilities', () => {
    it('should check positive numbers', () => {
      expect(compare(42).isPositive()).toBe(true);
      expect(compare(-5).isPositive()).toBe(false);
      expect(compare(0).isPositive()).toBe(false);
    });

    it('should check negative numbers', () => {
      expect(compare(-5).isNegative()).toBe(true);
      expect(compare(42).isNegative()).toBe(false);
      expect(compare(0).isNegative()).toBe(false);
    });

    it('should check integers', () => {
      expect(compare(42).isInteger()).toBe(true);
      expect(compare(3.14).isInteger()).toBe(false);
      expect(compare(-5).isInteger()).toBe(true);
    });

    it('should check finite numbers', () => {
      expect(compare(42).isFinite()).toBe(true);
      expect(compare(Infinity).isFinite()).toBe(false);
      expect(compare(-Infinity).isFinite()).toBe(false);
      expect(compare(NaN).isFinite()).toBe(false);
    });
  });

  describe('Date utilities', () => {
    it('should check valid dates', () => {
      expect(compare(new Date()).isDate()).toBe(true);
      expect(compare(new Date('2023-01-01')).isDate()).toBe(true);
      expect(compare(new Date('invalid')).isDate()).toBe(false);
      expect(compare('2023-01-01').isDate()).toBe(false);
    });
  });

  describe('String format utilities', () => {
    it('should check email format', () => {
      expect(compare('user@example.com').isEmail()).toBe(true);
      expect(compare('invalid-email').isEmail()).toBe(false);
      expect(compare('@example.com').isEmail()).toBe(false);
      expect(compare('user@').isEmail()).toBe(false);
      expect(compare(123).isEmail()).toBe(false);
    });

    it('should check URL format', () => {
      expect(compare('https://example.com').isUrl()).toBe(true);
      expect(compare('http://example.com/path').isUrl()).toBe(true);
      expect(compare('not-a-url').isUrl()).toBe(false);
      expect(compare('ftp://example.com').isUrl()).toBe(true);
      expect(compare(123).isUrl()).toBe(false);
    });

    it('should check JSON format', () => {
      expect(compare('{"a":1}').isJson()).toBe(true);
      expect(compare('[1,2,3]').isJson()).toBe(true);
      expect(compare('invalid json').isJson()).toBe(false);
      expect(compare('{"a":1').isJson()).toBe(false);
      expect(compare(123).isJson()).toBe(false);
    });
  });

  describe('Real-world usage', () => {
    it('should validate form data', () => {
      const email = 'user@example.com';
      const age = 25;
      const website = 'https://example.com';

      expect(
        compare(email).isEmail() &&
        compare(age).isPositive() &&
        compare(website).isUrl()
      ).toBe(true);
    });

    it('should validate API responses', () => {
      const response = {
        data: [],
        metadata: {},
      };

      expect(compare(response.data).isEmpty()).toBe(true);
      expect(compare(response.metadata).isEmpty()).toBe(true);
    });
  });
});

