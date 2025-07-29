import { describe, it, expect } from 'vitest';
import { raciData } from '../data';
import type { RaciEntry } from '../types';

// Mock the filtering logic from RaciMatrix.svelte
function filterData(data: RaciEntry[], filter: string): RaciEntry[] {
  if (!filter) return data;
  
  return data.filter(entry => 
    entry.task.toLowerCase().includes(filter.toLowerCase()) ||
    entry.person.toLowerCase().includes(filter.toLowerCase())
  );
}

// Helper function to get unique tasks from filtered data
function getUniqueTasks(data: RaciEntry[]): string[] {
  return [...new Set(data.map(entry => entry.task))];
}

// Helper function to get unique persons from filtered data
function getUniquePersons(data: RaciEntry[]): string[] {
  return [...new Set(data.map(entry => entry.person))];
}

describe('RACI Matrix Filter Functionality', () => {
  describe('Filter by Task', () => {
    it('should filter by exact task name', () => {
      const filtered = filterData(raciData, 'Project Planning');
      const uniqueTasks = getUniqueTasks(filtered);
      
      expect(filtered.length).toBeGreaterThan(0);
      expect(uniqueTasks).toEqual(['Project Planning']);
      expect(filtered.every(entry => entry.task === 'Project Planning')).toBe(true);
    });

    it('should filter by partial task name', () => {
      const filtered = filterData(raciData, 'Project');
      const uniqueTasks = getUniqueTasks(filtered);
      
      expect(filtered.length).toBeGreaterThan(0);
      expect(uniqueTasks).toContain('Project Planning');
      expect(uniqueTasks).toContain('Project Completion');
      expect(uniqueTasks.length).toBe(2);
    });

    it('should filter by task name case insensitive', () => {
      const filteredLower = filterData(raciData, 'project planning');
      const filteredUpper = filterData(raciData, 'PROJECT PLANNING');
      const filteredMixed = filterData(raciData, 'Project Planning');
      
      expect(filteredLower).toEqual(filteredUpper);
      expect(filteredUpper).toEqual(filteredMixed);
      expect(filteredLower.length).toBeGreaterThan(0);
    });

    it('should return empty array for non-existent task', () => {
      const filtered = filterData(raciData, 'NonExistentTask');
      
      expect(filtered).toEqual([]);
    });
  });

  describe('Filter by Person', () => {
    it('should filter by exact person name', () => {
      const filtered = filterData(raciData, 'Alice');
      const uniquePersons = getUniquePersons(filtered);
      
      expect(filtered.length).toBeGreaterThan(0);
      expect(uniquePersons).toEqual(['Alice']);
      expect(filtered.every(entry => entry.person === 'Alice')).toBe(true);
    });

    it('should filter by partial person name', () => {
      const filtered = filterData(raciData, 'Al');
      const uniquePersons = getUniquePersons(filtered);
      
      expect(filtered.length).toBeGreaterThan(0);
      expect(uniquePersons).toContain('Alice');
      // Note: 'Al' matches both 'Alice' (person) and 'Quality Assurance' (task contains 'al')
      expect(uniquePersons).toContain('Alice');
    });

    it('should filter by person name case insensitive', () => {
      const filteredLower = filterData(raciData, 'alice');
      const filteredUpper = filterData(raciData, 'ALICE');
      const filteredMixed = filterData(raciData, 'Alice');
      
      expect(filteredLower).toEqual(filteredUpper);
      expect(filteredUpper).toEqual(filteredMixed);
      expect(filteredLower.length).toBeGreaterThan(0);
    });

    it('should return empty array for non-existent person', () => {
      const filtered = filterData(raciData, 'NonExistentPerson');
      
      expect(filtered).toEqual([]);
    });
  });

  describe('Filter Edge Cases', () => {
    it('should return all data when filter is empty string', () => {
      const filtered = filterData(raciData, '');
      
      expect(filtered).toEqual(raciData);
      expect(filtered.length).toBe(raciData.length);
    });

    it('should return all data when filter is whitespace only', () => {
      const filtered = filterData(raciData, '   ');
      
      expect(filtered).toEqual(raciData);
      expect(filtered.length).toBe(raciData.length);
    });

    it('should handle single character filter', () => {
      const filtered = filterData(raciData, 'A');
      const uniqueTasks = getUniqueTasks(filtered);
      const uniquePersons = getUniquePersons(filtered);
      
      expect(filtered.length).toBeGreaterThan(0);
      // Should match tasks starting with 'A' and persons starting with 'A'
      expect(uniqueTasks.some(task => task.startsWith('A')) || 
             uniquePersons.some(person => person.startsWith('A'))).toBe(true);
    });

    it('should handle special characters in filter', () => {
      const filtered = filterData(raciData, '!@#$%');
      
      expect(filtered).toEqual([]);
    });

    it('should handle numbers in filter', () => {
      const filtered = filterData(raciData, '123');
      
      expect(filtered).toEqual([]);
    });
  });

  describe('Filter Performance and Data Integrity', () => {
    it('should maintain data structure integrity after filtering', () => {
      const filtered = filterData(raciData, 'Project');
      
      filtered.forEach(entry => {
        expect(entry).toHaveProperty('task');
        expect(entry).toHaveProperty('person');
        expect(entry).toHaveProperty('role');
        expect(typeof entry.task).toBe('string');
        expect(typeof entry.person).toBe('string');
        expect(['R', 'A', 'C', 'I']).toContain(entry.role);
      });
    });

    it('should not modify original data', () => {
      const originalLength = raciData.length;
      const originalData = [...raciData];
      
      filterData(raciData, 'Project');
      
      expect(raciData.length).toBe(originalLength);
      expect(raciData).toEqual(originalData);
    });

    it('should handle multiple filter operations', () => {
      const firstFilter = filterData(raciData, 'Project');
      const secondFilter = filterData(firstFilter, 'Alice');
      const thirdFilter = filterData(secondFilter, 'Planning');
      
      expect(secondFilter.length).toBeLessThanOrEqual(firstFilter.length);
      expect(thirdFilter.length).toBeLessThanOrEqual(secondFilter.length);
    });
  });

  describe('Filter with Complex Scenarios', () => {
    it('should filter by common substring in both task and person', () => {
      // This test assumes there might be common substrings
      const filtered = filterData(raciData, 'a'); // Common letter
      
      expect(filtered.length).toBeGreaterThan(0);
      // Should match entries where either task or person contains 'a'
      filtered.forEach(entry => {
        expect(
          entry.task.toLowerCase().includes('a') || 
          entry.person.toLowerCase().includes('a')
        ).toBe(true);
      });
    });

    it('should handle filter that matches multiple tasks and persons', () => {
      const filtered = filterData(raciData, 'e'); // Common letter
      
      expect(filtered.length).toBeGreaterThan(0);
      const uniqueTasks = getUniqueTasks(filtered);
      const uniquePersons = getUniquePersons(filtered);
      
      // Should match multiple entries
      expect(uniqueTasks.length + uniquePersons.length).toBeGreaterThan(2);
    });

    it('should preserve all RACI roles in filtered results', () => {
      const filtered = filterData(raciData, 'Project');
      const roles = [...new Set(filtered.map(entry => entry.role))];
      
      expect(roles).toEqual(expect.arrayContaining(['R', 'A', 'C', 'I']));
    });
  });

  describe('Filter Validation', () => {
    it('should handle null filter gracefully', () => {
      // @ts-ignore - Testing null input
      const filtered = filterData(raciData, null);
      
      expect(filtered).toEqual(raciData);
    });

    it('should handle undefined filter gracefully', () => {
      // @ts-ignore - Testing undefined input
      const filtered = filterData(raciData, undefined);
      
      expect(filtered).toEqual(raciData);
    });

    it('should handle very long filter strings', () => {
      const longFilter = 'a'.repeat(1000);
      const filtered = filterData(raciData, longFilter);
      
      expect(filtered).toEqual([]);
    });
  });

  describe('Filter Results Analysis', () => {
    it('should return correct number of entries for specific task', () => {
      const projectPlanningEntries = filterData(raciData, 'Project Planning');
      
      // Should have exactly 4 entries for Project Planning (one for each person)
      expect(projectPlanningEntries.length).toBe(4);
      expect(projectPlanningEntries.every(entry => entry.task === 'Project Planning')).toBe(true);
    });

    it('should return correct number of entries for specific person', () => {
      const aliceEntries = filterData(raciData, 'Alice');
      
      // Should have entries for all tasks Alice is involved in
      expect(aliceEntries.length).toBeGreaterThan(0);
      expect(aliceEntries.every(entry => entry.person === 'Alice')).toBe(true);
    });

    it('should maintain relationship integrity in filtered results', () => {
      const filtered = filterData(raciData, 'Project');
      
      // Each entry should have valid task-person-role combination
      filtered.forEach(entry => {
        const originalEntry = raciData.find(
          original => original.task === entry.task && 
                     original.person === entry.person && 
                     original.role === entry.role
        );
        expect(originalEntry).toBeDefined();
      });
    });
  });
}); 