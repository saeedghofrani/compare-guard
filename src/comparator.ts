import { resolvePath, normalizePath } from './path-resolver';
import { Path, Validator, CompareOptions } from './types';

/**
 * Check if a property name is safe to access (prevents prototype pollution)
 * Re-exported from path-resolver for internal use
 */
function isSafeProperty(prop: string | number): boolean {
  if (typeof prop === 'number') {
    return true;
  }
  const DANGEROUS_PROPS = ['__proto__', 'constructor', 'prototype'];
  return !DANGEROUS_PROPS.includes(prop);
}

/**
 * Fluent comparator class for safe comparisons on nested object paths or direct values
 */
export class Comparator {
  private value: any;
  private pathExists: boolean;

  constructor(
    objOrValue: any,
    path?: Path,
    options: CompareOptions = {}
  ) {
    // If path is not provided, treat first argument as direct value
    if (path === undefined) {
      this.value = objOrValue;
      this.pathExists = objOrValue !== undefined;
      return;
    }

    // Otherwise, resolve path in object
    const segments = normalizePath(path);
    this.value = resolvePath(objOrValue, path, options.defaultValue);
    
    // Check if path actually exists (not just default value)
    // exists() should return true if path exists and value is not undefined
    let current = objOrValue;
    this.pathExists = true;
    
    for (const segment of segments) {
      if (current === undefined) {
        // undefined means path doesn't exist
        this.pathExists = false;
        break;
      }
      
      if (typeof segment === 'number') {
        if (Array.isArray(current) && segment >= 0 && segment < current.length) {
          current = current[segment];
        } else {
          this.pathExists = false;
          break;
        }
      } else {
        // Security: Block access to dangerous properties FIRST (even if they exist)
        // This prevents prototype pollution attacks
        if (!isSafeProperty(segment)) {
          this.pathExists = false;
          break;
        }
        
        // Use Object.prototype.hasOwnProperty.call for safety
        // Prevents accessing inherited properties (except for arrays which have numeric indices)
        if (
          typeof current === 'object' &&
          current !== null &&
          !Array.isArray(current)
        ) {
          // Only access if it's an own property (not inherited)
          if (Object.prototype.hasOwnProperty.call(current, segment)) {
            current = current[segment];
          } else {
            this.pathExists = false;
            break;
          }
        } else {
          this.pathExists = false;
          break;
        }
      }
    }
    
    // Path exists only if we reached the end AND the final value is not undefined
    if (this.pathExists && current === undefined) {
      this.pathExists = false;
    }
  }

  /**
   * Get the resolved value
   */
  getValue(): any {
    return this.value;
  }

  /**
   * Check if path exists in the object and value is not undefined
   * Returns true for null values (path exists, value is null)
   * Returns false if path doesn't exist or value is undefined
   */
  exists(): boolean {
    return this.pathExists && this.value !== undefined;
  }

  /**
   * Deep equality comparison for objects and arrays
   * Uses shallow comparison for primitives
   */
  private deepEqual(a: any, b: any): boolean {
    if (a === b) {
      return true;
    }

    if (a == null || b == null) {
      return false;
    }

    if (typeof a !== 'object' || typeof b !== 'object') {
      return false;
    }

    // Handle arrays
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) {
        return false;
      }
      for (let i = 0; i < a.length; i++) {
        if (!this.deepEqual(a[i], b[i])) {
          return false;
        }
      }
      return true;
    }

    // Handle objects
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);

    if (keysA.length !== keysB.length) {
      return false;
    }

    for (const key of keysA) {
      if (!keysB.includes(key)) {
        return false;
      }
      if (!this.deepEqual(a[key], b[key])) {
        return false;
      }
    }

    return true;
  }

  /**
   * Check if value equals expected value (strict equality)
   */
  eq(expected: any): boolean {
    return this.value === expected;
  }

  /**
   * Check if value deeply equals expected value (deep equality for objects/arrays)
   */
  deepEq(expected: any): boolean {
    return this.deepEqual(this.value, expected);
  }

  /**
   * Check if value does not equal expected value
   */
  neq(expected: any): boolean {
    return this.value !== expected;
  }

  /**
   * Check if value is strictly equal to null
   */
  isNull(): boolean {
    return this.value === null;
  }

  /**
   * Check if value is undefined
   */
  isUndefined(): boolean {
    return this.value === undefined;
  }

  /**
   * Check if value is null or undefined
   */
  isNullOrUndefined(): boolean {
    return this.value == null;
  }

  /**
   * Check if value is a string
   */
  isString(): boolean {
    return typeof this.value === 'string';
  }

  /**
   * Check if value is a number
   */
  isNumber(): boolean {
    return typeof this.value === 'number' && !isNaN(this.value);
  }

  /**
   * Check if value is a boolean
   */
  isBoolean(): boolean {
    return typeof this.value === 'boolean';
  }

  /**
   * Check if value is an array
   */
  isArray(): boolean {
    return Array.isArray(this.value);
  }

  /**
   * Check if value is an object (and not null or array)
   */
  isObject(): boolean {
    return (
      typeof this.value === 'object' &&
      this.value !== null &&
      !Array.isArray(this.value)
    );
  }

  /**
   * Check if value is truthy
   */
  isTruthy(): boolean {
    return Boolean(this.value);
  }

  /**
   * Check if value is falsy
   */
  isFalsy(): boolean {
    return !this.value;
  }

  /**
   * Check if value is greater than expected
   */
  gt(expected: number): boolean {
    if (typeof this.value !== 'number' || typeof expected !== 'number') {
      return false;
    }
    return this.value > expected;
  }

  /**
   * Check if value is greater than or equal to expected
   */
  gte(expected: number): boolean {
    if (typeof this.value !== 'number' || typeof expected !== 'number') {
      return false;
    }
    return this.value >= expected;
  }

  /**
   * Check if value is less than expected
   */
  lt(expected: number): boolean {
    if (typeof this.value !== 'number' || typeof expected !== 'number') {
      return false;
    }
    return this.value < expected;
  }

  /**
   * Check if value is less than or equal to expected
   */
  lte(expected: number): boolean {
    if (typeof this.value !== 'number' || typeof expected !== 'number') {
      return false;
    }
    return this.value <= expected;
  }

  /**
   * Check if value is between min and max (inclusive)
   */
  between(min: number, max: number): boolean {
    return this.gte(min) && this.lte(max);
  }

  /**
   * Check if string value matches regex pattern
   * Note: This method should be used after isString() check in all() conditions
   */
  matches(pattern: RegExp | string): boolean {
    if (typeof this.value !== 'string') {
      return false;
    }
    const regex = typeof pattern === 'string' ? new RegExp(pattern) : pattern;
    return regex.test(this.value);
  }

  /**
   * Check if array contains value
   */
  includes(value: any): boolean {
    if (!Array.isArray(this.value)) {
      return false;
    }
    return this.value.includes(value);
  }

  /**
   * Check if array has length greater than expected
   */
  lengthGt(expected: number): boolean {
    if (!Array.isArray(this.value) && typeof this.value !== 'string') {
      return false;
    }
    return this.value.length > expected;
  }

  /**
   * Check if array/string has length less than expected
   */
  lengthLt(expected: number): boolean {
    if (!Array.isArray(this.value) && typeof this.value !== 'string') {
      return false;
    }
    return this.value.length < expected;
  }

  /**
   * Check if array/string has length equal to expected
   */
  lengthEq(expected: number): boolean {
    if (!Array.isArray(this.value) && typeof this.value !== 'string') {
      return false;
    }
    return this.value.length === expected;
  }

  /**
   * Check if value has property
   */
  hasProperty(prop: string): boolean {
    if (typeof this.value !== 'object' || this.value === null) {
      return false;
    }
    return prop in this.value;
  }

  /**
   * Check if value has all properties
   */
  hasAllProperties(...props: string[]): boolean {
    return props.every((prop) => this.hasProperty(prop));
  }

  /**
   * Check if value has any of the properties
   */
  hasAnyProperty(...props: string[]): boolean {
    return props.some((prop) => this.hasProperty(prop));
  }

  /**
   * Custom validation function
   */
  validate(validator: Validator): boolean {
    try {
      return validator(this.value);
    } catch {
      return false;
    }
  }

  /**
   * Check if value is one of the expected values
   */
  oneOf(...values: any[]): boolean {
    return values.includes(this.value);
  }

  /**
   * Check if value is not one of the expected values
   */
  notOneOf(...values: any[]): boolean {
    return !values.includes(this.value);
  }

  /**
   * Check if string starts with prefix
   */
  startsWith(prefix: string): boolean {
    if (typeof this.value !== 'string') {
      return false;
    }
    return this.value.startsWith(prefix);
  }

  /**
   * Check if string ends with suffix
   */
  endsWith(suffix: string): boolean {
    if (typeof this.value !== 'string') {
      return false;
    }
    return this.value.endsWith(suffix);
  }

  /**
   * Check if string contains substring
   */
  contains(substring: string): boolean {
    if (typeof this.value !== 'string') {
      return false;
    }
    return this.value.includes(substring);
  }

  /**
   * Check if value is empty (empty string, empty array, empty object, null, undefined)
   */
  isEmpty(): boolean {
    if (this.value == null) {
      return true;
    }
    if (typeof this.value === 'string' || Array.isArray(this.value)) {
      return this.value.length === 0;
    }
    if (typeof this.value === 'object') {
      return Object.keys(this.value).length === 0;
    }
    return false;
  }

  /**
   * Check if value is not empty
   */
  isNotEmpty(): boolean {
    return !this.isEmpty();
  }

  /**
   * Check if value is a positive number
   */
  isPositive(): boolean {
    return this.isNumber() && this.value > 0;
  }

  /**
   * Check if value is a negative number
   */
  isNegative(): boolean {
    return this.isNumber() && this.value < 0;
  }

  /**
   * Check if value is an integer
   */
  isInteger(): boolean {
    return this.isNumber() && Number.isInteger(this.value);
  }

  /**
   * Check if value is a finite number (not Infinity or NaN)
   */
  isFinite(): boolean {
    return typeof this.value === 'number' && Number.isFinite(this.value);
  }

  /**
   * Check if value is a valid date
   */
  isDate(): boolean {
    return this.value instanceof Date && !isNaN(this.value.getTime());
  }

  /**
   * Check if value is a valid email format (basic check)
   */
  isEmail(): boolean {
    if (typeof this.value !== 'string') {
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(this.value);
  }

  /**
   * Check if value is a valid URL
   */
  isUrl(): boolean {
    if (typeof this.value !== 'string') {
      return false;
    }
    try {
      new URL(this.value);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Check if value is a valid JSON string
   */
  isJson(): boolean {
    if (typeof this.value !== 'string') {
      return false;
    }
    try {
      JSON.parse(this.value);
      return true;
    } catch {
      return false;
    }
  }

  // ==================== String Utilities ====================

  /**
   * Check if string is empty or contains only whitespace
   */
  isBlank(): boolean {
    if (typeof this.value !== 'string') {
      return false;
    }
    return this.value.trim().length === 0;
  }

  /**
   * Check if string contains only numeric characters
   */
  isNumeric(): boolean {
    if (typeof this.value !== 'string') {
      return false;
    }
    return /^\d+$/.test(this.value);
  }

  /**
   * Check if string contains only alphanumeric characters
   */
  isAlphaNumeric(): boolean {
    if (typeof this.value !== 'string') {
      return false;
    }
    return /^[a-zA-Z0-9]+$/.test(this.value);
  }

  /**
   * Check if string is all uppercase
   */
  isUppercase(): boolean {
    if (typeof this.value !== 'string') {
      return false;
    }
    return this.value.length > 0 && this.value === this.value.toUpperCase();
  }

  /**
   * Check if string is all lowercase
   */
  isLowercase(): boolean {
    if (typeof this.value !== 'string') {
      return false;
    }
    return this.value.length > 0 && this.value === this.value.toLowerCase();
  }

  /**
   * Case-insensitive string equality check
   */
  equalsIgnoreCase(expected: string): boolean {
    if (typeof this.value !== 'string' || typeof expected !== 'string') {
      return false;
    }
    return this.value.toLowerCase() === expected.toLowerCase();
  }

  // ==================== Date/Time Comparisons ====================

  /**
   * Check if date is before another date
   */
  isBefore(date: Date | string | number): boolean {
    if (!this.isDate()) {
      return false;
    }
    try {
      const compareDate =
        date instanceof Date
          ? date
          : typeof date === 'string'
            ? new Date(date)
            : new Date(date);
      if (isNaN(compareDate.getTime())) {
        return false;
      }
      return (this.value as Date).getTime() < compareDate.getTime();
    } catch {
      return false;
    }
  }

  /**
   * Check if date is after another date
   */
  isAfter(date: Date | string | number): boolean {
    if (!this.isDate()) {
      return false;
    }
    try {
      const compareDate =
        date instanceof Date
          ? date
          : typeof date === 'string'
            ? new Date(date)
            : new Date(date);
      if (isNaN(compareDate.getTime())) {
        return false;
      }
      return (this.value as Date).getTime() > compareDate.getTime();
    } catch {
      return false;
    }
  }

  /**
   * Check if date is today
   */
  isToday(): boolean {
    if (!this.isDate()) {
      return false;
    }
    const today = new Date();
    const date = this.value as Date;
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  }

  /**
   * Check if date is in the past
   */
  isInPast(): boolean {
    if (!this.isDate()) {
      return false;
    }
    return (this.value as Date).getTime() < Date.now();
  }

  /**
   * Check if date is in the future
   */
  isInFuture(): boolean {
    if (!this.isDate()) {
      return false;
    }
    return (this.value as Date).getTime() > Date.now();
  }

  /**
   * Check if date is the same day as another date
   */
  isSameDay(date: Date | string | number): boolean {
    if (!this.isDate()) {
      return false;
    }
    try {
      const compareDate =
        date instanceof Date
          ? date
          : typeof date === 'string'
            ? new Date(date)
            : new Date(date);
      if (isNaN(compareDate.getTime())) {
        return false;
      }
      const valueDate = this.value as Date;
      return (
        valueDate.getDate() === compareDate.getDate() &&
        valueDate.getMonth() === compareDate.getMonth() &&
        valueDate.getFullYear() === compareDate.getFullYear()
      );
    } catch {
      return false;
    }
  }

  // ==================== Number Utilities ====================

  /**
   * Check if number is even
   */
  isEven(): boolean {
    return this.isInteger() && (this.value as number) % 2 === 0;
  }

  /**
   * Check if number is odd
   */
  isOdd(): boolean {
    return this.isInteger() && (this.value as number) % 2 !== 0;
  }

  /**
   * Check if number is divisible by another number
   */
  isDivisibleBy(divisor: number): boolean {
    if (!this.isNumber() || !Number.isFinite(divisor) || divisor === 0) {
      return false;
    }
    return (this.value as number) % divisor === 0;
  }

  /**
   * Check if number is a multiple of another number (alias for isDivisibleBy)
   */
  isMultipleOf(multiple: number): boolean {
    return this.isDivisibleBy(multiple);
  }

  /**
   * Check if number is within a range (inclusive) - alias for between()
   */
  inRange(min: number, max: number): boolean {
    return this.between(min, max);
  }

  // ==================== Array Utilities ====================

  /**
   * Check if value is an empty array
   */
  isEmptyArray(): boolean {
    return Array.isArray(this.value) && this.value.length === 0;
  }

  /**
   * Check if array/string has minimum length
   */
  hasMinLength(min: number): boolean {
    if (!Array.isArray(this.value) && typeof this.value !== 'string') {
      return false;
    }
    if (typeof min !== 'number' || min < 0) {
      return false;
    }
    return this.value.length >= min;
  }

  /**
   * Check if array/string has maximum length
   */
  hasMaxLength(max: number): boolean {
    if (!Array.isArray(this.value) && typeof this.value !== 'string') {
      return false;
    }
    if (typeof max !== 'number' || max < 0) {
      return false;
    }
    return this.value.length <= max;
  }

  /**
   * Check if all array elements match a predicate function
   */
  every(predicate: (item: any, index: number) => boolean): boolean {
    if (!Array.isArray(this.value)) {
      return false;
    }
    try {
      return this.value.every(predicate);
    } catch {
      return false;
    }
  }

  /**
   * Check if any array element matches a predicate function
   */
  some(predicate: (item: any, index: number) => boolean): boolean {
    if (!Array.isArray(this.value)) {
      return false;
    }
    try {
      return this.value.some(predicate);
    } catch {
      return false;
    }
  }

  // ==================== String Format Validators ====================

  /**
   * Check if string is a valid hex color (e.g., #FF0000 or #fff)
   */
  isHexColor(): boolean {
    if (typeof this.value !== 'string') {
      return false;
    }
    return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(this.value);
  }

  /**
   * Check if string is a valid UUID (v4 format)
   */
  isUUID(): boolean {
    if (typeof this.value !== 'string') {
      return false;
    }
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(this.value);
  }

  /**
   * Check if string is a valid IP address (IPv4 or IPv6)
   */
  isIP(): boolean {
    if (typeof this.value !== 'string') {
      return false;
    }

    // IPv4 regex
    const ipv4Regex =
      /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    if (ipv4Regex.test(this.value)) {
      return true;
    }

    // IPv6 regex (simplified)
    const ipv6Regex =
      /^(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$|^::1$|^::$/;
    return ipv6Regex.test(this.value);
  }

  /**
   * Check if string is a valid phone number format (basic international format)
   */
  isPhone(): boolean {
    if (typeof this.value !== 'string') {
      return false;
    }
    // Basic phone number regex (supports international format)
    // Allows: +1234567890, (123) 456-7890, 123-456-7890, 123.456.7890, etc.
    const phoneRegex =
      /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/;
    return phoneRegex.test(this.value.replace(/\s/g, ''));
  }

  // ==================== Comparison Helpers ====================

  /**
   * Check if number is close to expected value within precision (for floating point comparisons)
   */
  isCloseTo(expected: number, precision: number = 0.01): boolean {
    if (!this.isNumber() || typeof expected !== 'number') {
      return false;
    }
    return Math.abs((this.value as number) - expected) <= precision;
  }

  /**
   * Check if value is an instance of a specific class
   */
  isInstanceOf(Constructor: new (...args: any[]) => any): boolean {
    try {
      return this.value instanceof Constructor;
    } catch {
      return false;
    }
  }

  // ==================== Type Coercion Helpers ====================

  /**
   * Safely convert value to string
   * Returns empty string for null/undefined, otherwise String(value)
   */
  asString(): string {
    if (this.value == null) {
      return '';
    }
    return String(this.value);
  }

  /**
   * Safely convert value to number
   * Returns NaN if conversion fails
   */
  asNumber(): number {
    if (typeof this.value === 'number') {
      return this.value;
    }
    if (typeof this.value === 'string') {
      const parsed = parseFloat(this.value);
      return isNaN(parsed) ? NaN : parsed;
    }
    if (typeof this.value === 'boolean') {
      return this.value ? 1 : 0;
    }
    return NaN;
  }

  /**
   * Safely convert value to integer
   * Returns NaN if conversion fails
   */
  asInteger(): number {
    if (typeof this.value === 'number') {
      return Math.trunc(this.value);
    }
    if (typeof this.value === 'string') {
      const parsed = parseInt(this.value, 10);
      return isNaN(parsed) ? NaN : parsed;
    }
    if (typeof this.value === 'boolean') {
      return this.value ? 1 : 0;
    }
    return NaN;
  }
}

