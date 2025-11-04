import { Comparator } from './comparator';
import { Path, CompareOptions, ComparisonResult } from './types';

/**
 * Main compare function - creates a Comparator instance for fluent comparisons
 * 
 * Supports both nested object paths and direct value comparisons:
 * 
 * @example
 * ```typescript
 * // Nested object path
 * compare(obj, 'deep.nested.property').eq('value')
 * compare(obj, ['data', 'users', 0, 'name']).exists()
 * 
 * // Direct value comparison
 * compare('text').eq('text')
 * compare(42).gt(10)
 * compare(true).isTruthy()
 * ```
 */
export function compare<T = any>(
  obj: T,
  path?: Path,
  options?: CompareOptions
): Comparator;
export function compare<T = any>(value: T): Comparator;
export function compare<T = any>(
  objOrValue: T,
  path?: Path | CompareOptions,
  options?: CompareOptions
): Comparator {
  // If only one argument, treat as direct value
  if (path === undefined) {
    return new Comparator(objOrValue);
  }
  
  // If second argument is options object, treat first as direct value
  if (typeof path === 'object' && !Array.isArray(path) && 'defaultValue' in path) {
    return new Comparator(objOrValue, undefined, path as CompareOptions);
  }
  
  // Otherwise, treat as object + path
  return new Comparator(objOrValue, path as Path, options);
}

/**
 * Check if ALL conditions pass
 * 
 * @example
 * ```typescript
 * all([
 *   compare(obj1, 'path1').eq('value1'),
 *   compare(obj2, 'path2').gt(10),
 *   compare(obj3, 'path3').exists()
 * ])
 * ```
 */
export function all(conditions: ComparisonResult[]): boolean {
  if (conditions.length === 0) {
    return true;
  }
  return conditions.every((condition) => condition === true);
}

/**
 * Check if ANY condition passes
 * 
 * @example
 * ```typescript
 * any([
 *   compare(obj1, 'path1').eq('value1'),
 *   compare(obj2, 'path2').gt(10)
 * ])
 * ```
 */
export function any(conditions: ComparisonResult[]): boolean {
  if (conditions.length === 0) {
    return false;
  }
  return conditions.some((condition) => condition === true);
}

/**
 * Check if NONE of the conditions pass
 * 
 * @example
 * ```typescript
 * none([
 *   compare(obj, 'path1').eq('value1'),
 *   compare(obj, 'path2').eq('value2')
 * ])
 * ```
 */
export function none(conditions: ComparisonResult[]): boolean {
  return !any(conditions);
}

// Re-export types
export type { Path, CompareOptions, ComparisonResult, Validator } from './types';
export { Comparator } from './comparator';
export { resolvePath, normalizePath } from './path-resolver';

// Default export
export default {
  compare,
  all,
  any,
  none,
};

