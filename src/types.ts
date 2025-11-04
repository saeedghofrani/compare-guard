/**
 * Path can be a string (dot notation) or array of strings/numbers
 */
export type Path = string | (string | number)[];

/**
 * Result of a comparison operation
 */
export type ComparisonResult = boolean;

/**
 * Custom validation function
 */
export type Validator<T = any> = (value: T) => boolean;

/**
 * Options for path resolution
 */
export interface CompareOptions {
  /**
   * Default value to return if path doesn't exist
   */
  defaultValue?: any;
  /**
   * Whether to throw errors (default: false)
   */
  throwOnError?: boolean;
}

