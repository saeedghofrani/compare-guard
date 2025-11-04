import { Path } from './types';

/**
 * Dangerous property names that should be blocked to prevent prototype pollution
 */
const DANGEROUS_PROPS = ['__proto__', 'constructor', 'prototype'];

/**
 * Check if a property name is safe to access (prevents prototype pollution)
 */
function isSafeProperty(prop: string | number): boolean {
  if (typeof prop === 'number') {
    return true;
  }
  return !DANGEROUS_PROPS.includes(prop);
}

/**
 * Validate and sanitize path segments
 */
function validatePathSegments(segments: (string | number)[]): (string | number)[] {
  return segments.filter((segment) => {
    if (typeof segment === 'string') {
      // Block dangerous property names
      if (!isSafeProperty(segment)) {
        return false;
      }
      // Block empty strings (shouldn't happen, but safety first)
      if (segment === '') {
        return false;
      }
    }
    return true;
  });
}

/**
 * Parse a path string into an array of segments
 * Supports: 'data.users[0].name' -> ['data', 'users', 0, 'name']
 */
function parsePathString(path: string): (string | number)[] {
  const segments: (string | number)[] = [];
  let current = '';
  let inBrackets = false;
  let bracketContent = '';

  for (let i = 0; i < path.length; i++) {
    const char = path[i];

    if (char === '[') {
      if (current) {
        segments.push(current);
        current = '';
      }
      inBrackets = true;
      bracketContent = '';
    } else if (char === ']') {
      inBrackets = false;
      const index = parseInt(bracketContent, 10);
      if (!isNaN(index)) {
        segments.push(index);
      } else {
        segments.push(bracketContent);
      }
      bracketContent = '';
    } else if (inBrackets) {
      bracketContent += char;
    } else if (char === '.') {
      if (current) {
        segments.push(current);
        current = '';
      }
    } else {
      current += char;
    }
  }

  if (current) {
    segments.push(current);
  }

  return segments;
}

/**
 * Check if path contains any dangerous properties
 */
function containsDangerousProperty(segments: (string | number)[]): boolean {
  return segments.some((segment) => {
    if (typeof segment === 'string') {
      return !isSafeProperty(segment);
    }
    return false;
  });
}

/**
 * Normalize path to array format
 * Validates and sanitizes path segments for security
 * Returns empty array if dangerous properties are found (blocked)
 */
export function normalizePath(path: Path): (string | number)[] {
  let segments: (string | number)[];
  
  if (Array.isArray(path)) {
    segments = path;
  } else if (typeof path === 'string') {
    // Validate string path length to prevent DoS
    if (path.length > 10000) {
      throw new Error('Path string too long (max 10000 characters)');
    }
    segments = parsePathString(path);
  } else {
    throw new TypeError('Path must be a string or array');
  }
  
  // SECURITY: Block paths containing dangerous properties
  if (containsDangerousProperty(segments)) {
    return []; // Return empty array to block access
  }
  
  // Validate and sanitize segments (remove empty strings, etc.)
  const validated = validatePathSegments(segments);
  
  // Limit path depth to prevent excessive nesting
  if (validated.length > 100) {
    throw new Error('Path depth too deep (max 100 segments)');
  }
  
  return validated;
}

/**
 * Safely resolve a nested path in an object
 * Returns undefined if any segment is missing
 */
export function resolvePath(
  obj: any,
  path: Path,
  defaultValue?: any
): any {
  if (obj == null) {
    return defaultValue;
  }

  const segments = normalizePath(path);

  // If segments is empty, it could mean:
  // 1. Original path was empty (should return obj)
  // 2. Path was blocked for security (should return undefined/defaultValue)
  // We check if original path was empty by checking if it's an empty string or empty array
  if (segments.length === 0) {
    // If original path was explicitly empty, return obj
    if (path === '' || (Array.isArray(path) && path.length === 0)) {
      return obj ?? defaultValue;
    }
    // Otherwise, path was blocked for security reasons
    return defaultValue;
  }

  let current: any = obj;

  for (const segment of segments) {
    if (current == null) {
      return defaultValue;
    }

    if (typeof segment === 'number') {
      if (Array.isArray(current)) {
        current = current[segment];
      } else {
        return defaultValue;
      }
    } else {
      // Security: Block access to dangerous properties FIRST
      if (!isSafeProperty(segment)) {
        return defaultValue;
      }
      
      // Use Object.prototype.hasOwnProperty.call for safety
      // Prevents prototype pollution attacks
      // Note: Even if property exists via hasOwnProperty, we check safety first
      if (
        typeof current === 'object' &&
        current !== null &&
        !Array.isArray(current)
      ) {
        // Double-check: hasOwnProperty AND safe property
        if (Object.prototype.hasOwnProperty.call(current, segment)) {
          current = current[segment];
        } else {
          return defaultValue;
        }
      } else {
        return defaultValue;
      }
    }
  }

  // If defaultValue is provided and current is undefined, use default
  // Otherwise return current (even if null)
  if (defaultValue !== undefined && current === undefined) {
    return defaultValue;
  }
  return current;
}

