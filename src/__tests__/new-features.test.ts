import { compare } from '../index';

describe('New Features', () => {
  // ==================== String Utilities ====================
  describe('String Utilities', () => {
    describe('isBlank', () => {
      it('should return true for empty string', () => {
        expect(compare('').isBlank()).toBe(true);
      });

      it('should return true for whitespace-only string', () => {
        expect(compare('   ').isBlank()).toBe(true);
        expect(compare('\t\n').isBlank()).toBe(true);
      });

      it('should return false for non-blank strings', () => {
        expect(compare('hello').isBlank()).toBe(false);
        expect(compare('  hello  ').isBlank()).toBe(false);
      });

      it('should return false for non-strings', () => {
        expect(compare(123).isBlank()).toBe(false);
        expect(compare(null).isBlank()).toBe(false);
      });
    });

    describe('isNumeric', () => {
      it('should return true for numeric strings', () => {
        expect(compare('123').isNumeric()).toBe(true);
        expect(compare('0').isNumeric()).toBe(true);
        expect(compare('999999').isNumeric()).toBe(true);
      });

      it('should return false for non-numeric strings', () => {
        expect(compare('123abc').isNumeric()).toBe(false);
        expect(compare('abc').isNumeric()).toBe(false);
        expect(compare('12.34').isNumeric()).toBe(false);
        expect(compare('-123').isNumeric()).toBe(false);
      });

      it('should return false for non-strings', () => {
        expect(compare(123).isNumeric()).toBe(false);
      });
    });

    describe('isAlphaNumeric', () => {
      it('should return true for alphanumeric strings', () => {
        expect(compare('abc123').isAlphaNumeric()).toBe(true);
        expect(compare('ABC123').isAlphaNumeric()).toBe(true);
        expect(compare('a1b2c3').isAlphaNumeric()).toBe(true);
      });

      it('should return false for strings with special characters', () => {
        expect(compare('abc-123').isAlphaNumeric()).toBe(false);
        expect(compare('abc 123').isAlphaNumeric()).toBe(false);
        expect(compare('abc@123').isAlphaNumeric()).toBe(false);
      });
    });

    describe('isUppercase / isLowercase', () => {
      it('should check uppercase strings', () => {
        expect(compare('HELLO').isUppercase()).toBe(true);
        expect(compare('Hello').isUppercase()).toBe(false);
        expect(compare('hello').isUppercase()).toBe(false);
        expect(compare('').isUppercase()).toBe(false);
      });

      it('should check lowercase strings', () => {
        expect(compare('hello').isLowercase()).toBe(true);
        expect(compare('Hello').isLowercase()).toBe(false);
        expect(compare('HELLO').isLowercase()).toBe(false);
        expect(compare('').isLowercase()).toBe(false);
      });
    });

    describe('equalsIgnoreCase', () => {
      it('should compare strings ignoring case', () => {
        expect(compare('Hello').equalsIgnoreCase('hello')).toBe(true);
        expect(compare('WORLD').equalsIgnoreCase('world')).toBe(true);
        expect(compare('Test').equalsIgnoreCase('TEST')).toBe(true);
      });

      it('should return false for different strings', () => {
        expect(compare('Hello').equalsIgnoreCase('World')).toBe(false);
      });

      it('should return false for non-strings', () => {
        expect(compare(123).equalsIgnoreCase('123')).toBe(false);
      });
    });
  });

  // ==================== Date/Time Comparisons ====================
  describe('Date/Time Comparisons', () => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    describe('isBefore / isAfter', () => {
      it('should check if date is before another date', () => {
        expect(compare(yesterday).isBefore(today)).toBe(true);
        expect(compare(today).isBefore(yesterday)).toBe(false);
      });

      it('should check if date is after another date', () => {
        expect(compare(tomorrow).isAfter(today)).toBe(true);
        expect(compare(today).isAfter(tomorrow)).toBe(false);
      });

      it('should work with date strings', () => {
        expect(compare(yesterday).isBefore(today.toISOString())).toBe(true);
        expect(compare(tomorrow).isAfter(today.toISOString())).toBe(true);
      });

      it('should return false for invalid dates', () => {
        expect(compare('invalid').isBefore(today)).toBe(false);
        expect(compare(today).isBefore('invalid')).toBe(false);
      });
    });

    describe('isToday', () => {
      it('should check if date is today', () => {
        expect(compare(today).isToday()).toBe(true);
        expect(compare(yesterday).isToday()).toBe(false);
        expect(compare(tomorrow).isToday()).toBe(false);
      });
    });

    describe('isInPast / isInFuture', () => {
      it('should check if date is in past', () => {
        expect(compare(yesterday).isInPast()).toBe(true);
        expect(compare(tomorrow).isInPast()).toBe(false);
      });

      it('should check if date is in future', () => {
        expect(compare(tomorrow).isInFuture()).toBe(true);
        expect(compare(yesterday).isInFuture()).toBe(false);
      });
    });

    describe('isSameDay', () => {
      it('should check if dates are the same day', () => {
        const date1 = new Date('2023-01-15T10:00:00');
        const date2 = new Date('2023-01-15T20:00:00');
        const date3 = new Date('2023-01-16T10:00:00');

        expect(compare(date1).isSameDay(date2)).toBe(true);
        expect(compare(date1).isSameDay(date3)).toBe(false);
      });
    });
  });

  // ==================== Number Utilities ====================
  describe('Number Utilities', () => {
    describe('isEven / isOdd', () => {
      it('should check if number is even', () => {
        expect(compare(2).isEven()).toBe(true);
        expect(compare(4).isEven()).toBe(true);
        expect(compare(0).isEven()).toBe(true);
        expect(compare(1).isEven()).toBe(false);
        expect(compare(3.14).isEven()).toBe(false); // Not integer
      });

      it('should check if number is odd', () => {
        expect(compare(1).isOdd()).toBe(true);
        expect(compare(3).isOdd()).toBe(true);
        expect(compare(2).isOdd()).toBe(false);
        expect(compare(3.14).isOdd()).toBe(false); // Not integer
      });
    });

    describe('isDivisibleBy / isMultipleOf', () => {
      it('should check if number is divisible by another', () => {
        expect(compare(10).isDivisibleBy(2)).toBe(true);
        expect(compare(15).isDivisibleBy(3)).toBe(true);
        expect(compare(10).isDivisibleBy(3)).toBe(false);
      });

      it('should work with isMultipleOf alias', () => {
        expect(compare(10).isMultipleOf(2)).toBe(true);
        expect(compare(15).isMultipleOf(5)).toBe(true);
      });

      it('should return false for division by zero', () => {
        expect(compare(10).isDivisibleBy(0)).toBe(false);
      });
    });

    describe('inRange', () => {
      it('should check if number is in range', () => {
        expect(compare(5).inRange(1, 10)).toBe(true);
        expect(compare(1).inRange(1, 10)).toBe(true);
        expect(compare(10).inRange(1, 10)).toBe(true);
        expect(compare(0).inRange(1, 10)).toBe(false);
        expect(compare(11).inRange(1, 10)).toBe(false);
      });
    });
  });

  // ==================== Array Utilities ====================
  describe('Array Utilities', () => {
    describe('isEmptyArray', () => {
      it('should check if array is empty', () => {
        expect(compare([]).isEmptyArray()).toBe(true);
        expect(compare([1, 2, 3]).isEmptyArray()).toBe(false);
      });

      it('should return false for non-arrays', () => {
        expect(compare('').isEmptyArray()).toBe(false);
        expect(compare({}).isEmptyArray()).toBe(false);
      });
    });

    describe('hasMinLength / hasMaxLength', () => {
      it('should check minimum length', () => {
        expect(compare([1, 2, 3]).hasMinLength(3)).toBe(true);
        expect(compare([1, 2]).hasMinLength(3)).toBe(false);
        expect(compare('hello').hasMinLength(5)).toBe(true);
      });

      it('should check maximum length', () => {
        expect(compare([1, 2, 3]).hasMaxLength(5)).toBe(true);
        expect(compare([1, 2, 3]).hasMaxLength(2)).toBe(false);
        expect(compare('hello').hasMaxLength(10)).toBe(true);
      });
    });

    describe('every / some', () => {
      it('should check if all elements match predicate', () => {
        expect(compare([2, 4, 6]).every((n) => n % 2 === 0)).toBe(true);
        expect(compare([2, 4, 5]).every((n) => n % 2 === 0)).toBe(false);
      });

      it('should check if any element matches predicate', () => {
        expect(compare([1, 2, 3]).some((n) => n > 2)).toBe(true);
        expect(compare([1, 2, 3]).some((n) => n > 5)).toBe(false);
      });

      it('should handle errors gracefully', () => {
        expect(
          compare([1, 2, 3]).every(() => {
            throw new Error('test');
          })
        ).toBe(false);
      });
    });
  });

  // ==================== String Format Validators ====================
  describe('String Format Validators', () => {
    describe('isHexColor', () => {
      it('should validate hex colors', () => {
        expect(compare('#FF0000').isHexColor()).toBe(true);
        expect(compare('#fff').isHexColor()).toBe(true);
        expect(compare('#abc123').isHexColor()).toBe(true);
        expect(compare('FF0000').isHexColor()).toBe(false);
        expect(compare('#gggggg').isHexColor()).toBe(false);
      });
    });

    describe('isUUID', () => {
      it('should validate UUIDs', () => {
        expect(
          compare('550e8400-e29b-41d4-a716-446655440000').isUUID()
        ).toBe(true);
        expect(compare('550e8400-e29b-41d4-a716').isUUID()).toBe(false);
        expect(compare('not-a-uuid').isUUID()).toBe(false);
      });
    });

    describe('isIP', () => {
      it('should validate IP addresses', () => {
        expect(compare('192.168.1.1').isIP()).toBe(true);
        expect(compare('127.0.0.1').isIP()).toBe(true);
        expect(compare('256.1.1.1').isIP()).toBe(false);
        expect(compare('not.an.ip').isIP()).toBe(false);
      });
    });

    describe('isPhone', () => {
      it('should validate phone numbers', () => {
        expect(compare('+1234567890').isPhone()).toBe(true);
        expect(compare('(123) 456-7890').isPhone()).toBe(true);
        expect(compare('123-456-7890').isPhone()).toBe(true);
        expect(compare('123.456.7890').isPhone()).toBe(true);
        expect(compare('abc').isPhone()).toBe(false);
      });
    });
  });

  // ==================== Comparison Helpers ====================
  describe('Comparison Helpers', () => {
    describe('isCloseTo', () => {
      it('should check if number is close to expected', () => {
        expect(compare(0.1 + 0.2).isCloseTo(0.3, 0.01)).toBe(true);
        expect(compare(5.0).isCloseTo(5.1, 0.2)).toBe(true);
        expect(compare(5.0).isCloseTo(6.0, 0.5)).toBe(false);
      });

      it('should use default precision', () => {
        expect(compare(5.0).isCloseTo(5.01, 0.01)).toBe(true);
      });
    });

    describe('isInstanceOf', () => {
      it('should check if value is instance of class', () => {
        expect(compare(new Date()).isInstanceOf(Date)).toBe(true);
        expect(compare([]).isInstanceOf(Array)).toBe(true);
        expect(compare('string').isInstanceOf(String)).toBe(false);
      });

      class TestClass {}
      it('should work with custom classes', () => {
        expect(compare(new TestClass()).isInstanceOf(TestClass)).toBe(true);
      });
    });
  });

  // ==================== Type Coercion Helpers ====================
  describe('Type Coercion Helpers', () => {
    describe('asString', () => {
      it('should convert values to string', () => {
        expect(compare(123).asString()).toBe('123');
        expect(compare(true).asString()).toBe('true');
        expect(compare(null).asString()).toBe('');
        expect(compare(undefined).asString()).toBe('');
      });
    });

    describe('asNumber', () => {
      it('should convert values to number', () => {
        expect(compare('123').asNumber()).toBe(123);
        expect(compare('123.45').asNumber()).toBe(123.45);
        expect(compare(true).asNumber()).toBe(1);
        expect(compare(false).asNumber()).toBe(0);
        expect(compare('abc').asNumber()).toBeNaN();
      });
    });

    describe('asInteger', () => {
      it('should convert values to integer', () => {
        expect(compare('123').asInteger()).toBe(123);
        expect(compare(123.99).asInteger()).toBe(123);
        expect(compare(true).asInteger()).toBe(1);
        expect(compare('abc').asInteger()).toBeNaN();
      });
    });
  });
});

