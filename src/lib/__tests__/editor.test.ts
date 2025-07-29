import { describe, it, expect } from 'vitest';
import type { RaciEntry } from '../types';

// Mock the editor validation logic
function validateJson(text: string): { isValid: boolean; errorMessage: string } {
  try {
    const parsed = JSON.parse(text);
    
    // Validate structure
    if (!Array.isArray(parsed)) {
      return { isValid: false, errorMessage: 'Data must be an array' };
    }

    // Validate each entry
    for (let i = 0; i < parsed.length; i++) {
      const entry = parsed[i];
      if (!entry || typeof entry !== 'object') {
        return { isValid: false, errorMessage: `Entry ${i + 1} must be an object` };
      }

      if (!entry.task || typeof entry.task !== 'string') {
        return { isValid: false, errorMessage: `Entry ${i + 1} must have a valid 'task' string property` };
      }

      if (!entry.person || typeof entry.person !== 'string') {
        return { isValid: false, errorMessage: `Entry ${i + 1} must have a valid 'person' string property` };
      }

      if (!entry.role || !['R', 'A', 'C', 'I'].includes(entry.role)) {
        return { isValid: false, errorMessage: `Entry ${i + 1} must have a valid 'role' property (R, A, C, or I)` };
      }
    }

    return { isValid: true, errorMessage: '' };
  } catch (error) {
    return { 
      isValid: false, 
      errorMessage: `Invalid JSON: ${error instanceof Error ? error.message : 'Unknown error'}` 
    };
  }
}

describe('RACI Editor', () => {
  describe('JSON Validation', () => {
    it('should validate correct JSON structure', () => {
      const validJson = `[
        {
          "task": "Project Planning",
          "person": "Alice",
          "role": "A"
        }
      ]`;
      
      const result = validateJson(validJson);
      expect(result.isValid).toBe(true);
      expect(result.errorMessage).toBe('');
    });

    it('should reject invalid JSON syntax', () => {
      const invalidJson = `[
        {
          "task": "Project Planning",
          "person": "Alice",
          "role": "A"
        }
      `; // Missing closing bracket
      
      const result = validateJson(invalidJson);
      expect(result.isValid).toBe(false);
      expect(result.errorMessage).toContain('Invalid JSON');
    });

    it('should reject non-array data', () => {
      const nonArrayJson = `{
        "task": "Project Planning",
        "person": "Alice",
        "role": "A"
      }`;
      
      const result = validateJson(nonArrayJson);
      expect(result.isValid).toBe(false);
      expect(result.errorMessage).toBe('Data must be an array');
    });

    it('should reject entries without task property', () => {
      const invalidJson = `[
        {
          "person": "Alice",
          "role": "A"
        }
      ]`;
      
      const result = validateJson(invalidJson);
      expect(result.isValid).toBe(false);
      expect(result.errorMessage).toContain("must have a valid 'task' string property");
    });

    it('should reject entries without person property', () => {
      const invalidJson = `[
        {
          "task": "Project Planning",
          "role": "A"
        }
      ]`;
      
      const result = validateJson(invalidJson);
      expect(result.isValid).toBe(false);
      expect(result.errorMessage).toContain("must have a valid 'person' string property");
    });

    it('should reject entries without role property', () => {
      const invalidJson = `[
        {
          "task": "Project Planning",
          "person": "Alice"
        }
      ]`;
      
      const result = validateJson(invalidJson);
      expect(result.isValid).toBe(false);
      expect(result.errorMessage).toContain("must have a valid 'role' property");
    });

    it('should reject invalid role values', () => {
      const invalidJson = `[
        {
          "task": "Project Planning",
          "person": "Alice",
          "role": "X"
        }
      ]`;
      
      const result = validateJson(invalidJson);
      expect(result.isValid).toBe(false);
      expect(result.errorMessage).toContain("must have a valid 'role' property (R, A, C, or I)");
    });

    it('should accept all valid role values', () => {
      const validRoles = ['R', 'A', 'C', 'I'];
      
      for (const role of validRoles) {
        const json = `[
          {
            "task": "Test Task",
            "person": "Test Person",
            "role": "${role}"
          }
        ]`;
        
        const result = validateJson(json);
        expect(result.isValid).toBe(true);
        expect(result.errorMessage).toBe('');
      }
    });

    it('should validate multiple entries', () => {
      const multipleEntriesJson = `[
        {
          "task": "Project Planning",
          "person": "Alice",
          "role": "A"
        },
        {
          "task": "Development",
          "person": "Bob",
          "role": "R"
        },
        {
          "task": "Testing",
          "person": "Charlie",
          "role": "C"
        }
      ]`;
      
      const result = validateJson(multipleEntriesJson);
      expect(result.isValid).toBe(true);
      expect(result.errorMessage).toBe('');
    });

    it('should identify specific entry with error', () => {
      const jsonWithError = `[
        {
          "task": "Project Planning",
          "person": "Alice",
          "role": "A"
        },
        {
          "task": "Development",
          "person": "Bob"
        },
        {
          "task": "Testing",
          "person": "Charlie",
          "role": "C"
        }
      ]`;
      
      const result = validateJson(jsonWithError);
      expect(result.isValid).toBe(false);
      expect(result.errorMessage).toContain('Entry 2 must have a valid');
    });
  });

  describe('Data Structure Validation', () => {
    it('should validate correct RaciEntry structure', () => {
      const validEntry: RaciEntry = {
        task: "Project Planning",
        person: "Alice",
        role: "A"
      };
      
      const json = JSON.stringify([validEntry]);
      const result = validateJson(json);
      expect(result.isValid).toBe(true);
    });

    it('should reject entries with non-string task', () => {
      const invalidJson = `[
        {
          "task": 123,
          "person": "Alice",
          "role": "A"
        }
      ]`;
      
      const result = validateJson(invalidJson);
      expect(result.isValid).toBe(false);
      expect(result.errorMessage).toContain("must have a valid 'task' string property");
    });

    it('should reject entries with non-string person', () => {
      const invalidJson = `[
        {
          "task": "Project Planning",
          "person": null,
          "role": "A"
        }
      ]`;
      
      const result = validateJson(invalidJson);
      expect(result.isValid).toBe(false);
      expect(result.errorMessage).toContain("must have a valid 'person' string property");
    });

    it('should reject empty task strings', () => {
      const invalidJson = `[
        {
          "task": "",
          "person": "Alice",
          "role": "A"
        }
      ]`;
      
      const result = validateJson(invalidJson);
      expect(result.isValid).toBe(false);
      expect(result.errorMessage).toContain("must have a valid 'task' string property");
    });

    it('should reject empty person strings', () => {
      const invalidJson = `[
        {
          "task": "Project Planning",
          "person": "",
          "role": "A"
        }
      ]`;
      
      const result = validateJson(invalidJson);
      expect(result.isValid).toBe(false);
      expect(result.errorMessage).toContain("must have a valid 'person' string property");
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty array', () => {
      const emptyArrayJson = '[]';
      const result = validateJson(emptyArrayJson);
      expect(result.isValid).toBe(true);
      expect(result.errorMessage).toBe('');
    });

    it('should handle whitespace in JSON', () => {
      const whitespaceJson = `  [  {
        "task": "Project Planning",
        "person": "Alice",
        "role": "A"
      }  ]  `;
      
      const result = validateJson(whitespaceJson);
      expect(result.isValid).toBe(true);
      expect(result.errorMessage).toBe('');
    });

    it('should handle special characters in strings', () => {
      const specialCharsJson = `[
        {
          "task": "Project Planning & Development",
          "person": "Alice O'Connor",
          "role": "A"
        }
      ]`;
      
      const result = validateJson(specialCharsJson);
      expect(result.isValid).toBe(true);
      expect(result.errorMessage).toBe('');
    });

    it('should handle unicode characters', () => {
      const unicodeJson = `[
        {
          "task": "Projektplanung",
          "person": "José García",
          "role": "A"
        }
      ]`;
      
      const result = validateJson(unicodeJson);
      expect(result.isValid).toBe(true);
      expect(result.errorMessage).toBe('');
    });
  });
}); 