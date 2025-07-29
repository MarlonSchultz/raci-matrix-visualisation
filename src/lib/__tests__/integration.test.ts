import { describe, it, expect } from 'vitest';
import { raciData } from '../data';
import { exportToCSV, exportToJSON, generateMatrixTable } from '../exportUtils';

describe('RACI Matrix Integration', () => {
  it('should export data to CSV format', () => {
    const csvContent = exportToCSV(raciData);
    
    expect(csvContent).toContain('"Task","Person","Role","Role Description"');
    expect(csvContent).toContain('Project Planning');
    expect(csvContent).toContain('Alice');
    expect(csvContent).toContain('A');
    expect(csvContent).toContain('Accountable');
  });

  it('should export data to JSON format', () => {
    const jsonContent = exportToJSON(raciData);
    const parsed = JSON.parse(jsonContent);
    
    expect(Array.isArray(parsed)).toBe(true);
    expect(parsed.length).toBe(raciData.length);
    expect(parsed[0]).toHaveProperty('task');
    expect(parsed[0]).toHaveProperty('person');
    expect(parsed[0]).toHaveProperty('role');
  });

  it('should generate HTML table', () => {
    const htmlContent = generateMatrixTable(raciData);
    
    expect(htmlContent).toContain('<table');
    expect(htmlContent).toContain('<tr>');
    expect(htmlContent).toContain('Project Planning');
    expect(htmlContent).toContain('Alice');
    expect(htmlContent).toContain('Task');
  });

  it('should handle empty data gracefully', () => {
    const emptyData: any[] = [];
    
    const csvContent = exportToCSV(emptyData);
    const jsonContent = exportToJSON(emptyData);
    const htmlContent = generateMatrixTable(emptyData);
    
    expect(csvContent).toContain('"Task","Person","Role","Role Description"');
    expect(jsonContent).toBe('[]');
    expect(htmlContent).toContain('<table');
  });

  it('should maintain data integrity across exports', () => {
    const csvContent = exportToCSV(raciData);
    const jsonContent = exportToJSON(raciData);
    const htmlContent = generateMatrixTable(raciData);
    
    // Check that all tasks are present in exports
    const uniqueTasks = [...new Set(raciData.map(entry => entry.task))];
    uniqueTasks.forEach(task => {
      expect(csvContent).toContain(task);
      expect(jsonContent).toContain(task);
      expect(htmlContent).toContain(task);
    });
    
    // Check that all persons are present in exports
    const uniquePersons = [...new Set(raciData.map(entry => entry.person))];
    uniquePersons.forEach(person => {
      expect(csvContent).toContain(person);
      expect(jsonContent).toContain(person);
      expect(htmlContent).toContain(person);
    });
  });
}); 