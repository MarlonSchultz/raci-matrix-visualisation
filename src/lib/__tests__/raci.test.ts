import { describe, it, expect } from 'vitest';
import { raciData, roleColors, roleLabels } from '../data';
import type { RaciEntry, RaciRole } from '../types';

describe('RACI Matrix Data', () => {
  it('should have valid RACI entries', () => {
    expect(raciData).toBeInstanceOf(Array);
    expect(raciData.length).toBeGreaterThan(0);
    
    raciData.forEach(entry => {
      expect(entry).toHaveProperty('task');
      expect(entry).toHaveProperty('person');
      expect(entry).toHaveProperty('role');
      expect(typeof entry.task).toBe('string');
      expect(typeof entry.person).toBe('string');
      expect(['R', 'A', 'C', 'I']).toContain(entry.role);
    });
  });

  it('should have valid role colors', () => {
    const expectedRoles: RaciRole[] = ['R', 'A', 'C', 'I'];
    
    expectedRoles.forEach(role => {
      expect(roleColors[role]).toBeDefined();
      expect(typeof roleColors[role]).toBe('string');
      expect(roleColors[role]).toMatch(/^#[0-9A-Fa-f]{6}$/); // Hex color format
    });
  });

  it('should have valid role labels', () => {
    const expectedRoles: RaciRole[] = ['R', 'A', 'C', 'I'];
    
    expectedRoles.forEach(role => {
      expect(roleLabels[role]).toBeDefined();
      expect(typeof roleLabels[role]).toBe('string');
      expect(roleLabels[role].length).toBeGreaterThan(0);
    });
  });
});

describe('RACI Data Filtering', () => {
  it('should filter by task', () => {
    const projectPlanningEntries = raciData.filter(entry => entry.task === 'Project Planning');
    
    expect(projectPlanningEntries.length).toBe(4);
    expect(projectPlanningEntries.every(entry => entry.task === 'Project Planning')).toBe(true);
  });

  it('should filter by person', () => {
    const aliceEntries = raciData.filter(entry => entry.person === 'Alice');
    
    expect(aliceEntries.length).toBeGreaterThan(0);
    expect(aliceEntries.every(entry => entry.person === 'Alice')).toBe(true);
  });

  it('should filter by role', () => {
    const accountableEntries = raciData.filter(entry => entry.role === 'A');
    
    expect(accountableEntries.length).toBeGreaterThan(0);
    expect(accountableEntries.every(entry => entry.role === 'A')).toBe(true);
  });

  it('should get unique tasks', () => {
    const uniqueTasks = [...new Set(raciData.map(entry => entry.task))];
    
    expect(uniqueTasks.length).toBeGreaterThan(0);
    expect(uniqueTasks).toEqual(expect.arrayContaining([
      'Project Planning',
      'Budget Approval',
      'Technical Implementation',
      'Quality Assurance',
      'Project Completion'
    ]));
  });

  it('should get unique persons', () => {
    const uniquePersons = [...new Set(raciData.map(entry => entry.person))];
    
    expect(uniquePersons.length).toBeGreaterThan(0);
    expect(uniquePersons).toEqual(expect.arrayContaining([
      'Alice',
      'Bob',
      'Carol',
      'David'
    ]));
  });
});

describe('RACI Role Validation', () => {
  it('should validate RACI roles', () => {
    const validRoles: RaciRole[] = ['R', 'A', 'C', 'I'];
    const invalidRoles = ['X', 'Y', 'Z', '1', '2'];
    
    validRoles.forEach(role => {
      expect(['R', 'A', 'C', 'I']).toContain(role);
    });
    
    invalidRoles.forEach(role => {
      expect(['R', 'A', 'C', 'I']).not.toContain(role);
    });
  });

  it('should have correct role mappings', () => {
    expect(roleLabels['A']).toBe('Accountable');
    expect(roleLabels['R']).toBe('Responsible');
    expect(roleLabels['C']).toBe('Consulted');
    expect(roleLabels['I']).toBe('Informed');
  });
});

describe('RACI Data Structure', () => {
  it('should have consistent data structure', () => {
    raciData.forEach(entry => {
      // Check that all required properties exist
      expect(entry).toHaveProperty('task');
      expect(entry).toHaveProperty('person');
      expect(entry).toHaveProperty('role');
      
      // Check that properties are not empty
      expect(entry.task.trim().length).toBeGreaterThan(0);
      expect(entry.person.trim().length).toBeGreaterThan(0);
      expect(entry.role.trim().length).toBeGreaterThan(0);
    });
  });

  it('should have no duplicate task-person combinations', () => {
    const combinations = raciData.map(entry => `${entry.task}-${entry.person}`);
    const uniqueCombinations = [...new Set(combinations)];
    
    expect(combinations.length).toBe(uniqueCombinations.length);
  });
}); 