import { describe, it, expect } from 'vitest';
import { raciData } from '../data';
import type { RaciEntry, HighlightState } from '../types';

// Mock highlighting logic
function getHighlightedConnections(
  data: RaciEntry[], 
  highlightState: HighlightState
): RaciEntry[] {
  if (!highlightState.selectedTask && !highlightState.selectedPerson && !highlightState.selectedRole) {
    return [];
  }

  return data.filter(entry => {
    const taskMatch = !highlightState.selectedTask || entry.task === highlightState.selectedTask;
    const personMatch = !highlightState.selectedPerson || entry.person === highlightState.selectedPerson;
    const roleMatch = !highlightState.selectedRole || entry.role === highlightState.selectedRole;
    
    return taskMatch && personMatch && roleMatch;
  });
}

// Helper function to get related tasks for a person
function getRelatedTasks(data: RaciEntry[], person: string): string[] {
  return [...new Set(data.filter(entry => entry.person === person).map(entry => entry.task))];
}

// Helper function to get related persons for a task
function getRelatedPersons(data: RaciEntry[], task: string): string[] {
  return [...new Set(data.filter(entry => entry.task === task).map(entry => entry.person))];
}

// Helper function to get all roles for a task-person combination
function getRolesForTaskPerson(data: RaciEntry[], task: string, person: string): string[] {
  return data
    .filter(entry => entry.task === task && entry.person === person)
    .map(entry => entry.role);
}

describe('RACI Matrix Highlighting Functionality', () => {
  describe('Task Highlighting', () => {
    it('should highlight all connections for a specific task', () => {
      const highlightState: HighlightState = { selectedTask: 'Project Planning' };
      const highlighted = getHighlightedConnections(raciData, highlightState);
      
      expect(highlighted.length).toBeGreaterThan(0);
      expect(highlighted.every(entry => entry.task === 'Project Planning')).toBe(true);
    });

    it('should highlight all persons involved in a task', () => {
      const task = 'Project Planning';
      const relatedPersons = getRelatedPersons(raciData, task);
      const highlightState: HighlightState = { selectedTask: task };
      const highlighted = getHighlightedConnections(raciData, highlightState);
      const highlightedPersons = [...new Set(highlighted.map(entry => entry.person))];
      
      expect(highlightedPersons).toEqual(relatedPersons);
    });

    it('should include all RACI roles for highlighted task', () => {
      const task = 'Project Planning';
      const highlightState: HighlightState = { selectedTask: task };
      const highlighted = getHighlightedConnections(raciData, highlightState);
      const roles = [...new Set(highlighted.map(entry => entry.role))];
      
      expect(roles).toEqual(expect.arrayContaining(['R', 'A', 'C', 'I']));
    });

    it('should return empty array for non-existent task', () => {
      const highlightState: HighlightState = { selectedTask: 'NonExistentTask' };
      const highlighted = getHighlightedConnections(raciData, highlightState);
      
      expect(highlighted).toEqual([]);
    });
  });

  describe('Person Highlighting', () => {
    it('should highlight all connections for a specific person', () => {
      const highlightState: HighlightState = { selectedPerson: 'Alice' };
      const highlighted = getHighlightedConnections(raciData, highlightState);
      
      expect(highlighted.length).toBeGreaterThan(0);
      expect(highlighted.every(entry => entry.person === 'Alice')).toBe(true);
    });

    it('should highlight all tasks a person is involved in', () => {
      const person = 'Alice';
      const relatedTasks = getRelatedTasks(raciData, person);
      const highlightState: HighlightState = { selectedPerson: person };
      const highlighted = getHighlightedConnections(raciData, highlightState);
      const highlightedTasks = [...new Set(highlighted.map(entry => entry.task))];
      
      expect(highlightedTasks).toEqual(relatedTasks);
    });

    it('should include all RACI roles for highlighted person', () => {
      const person = 'Alice';
      const highlightState: HighlightState = { selectedPerson: person };
      const highlighted = getHighlightedConnections(raciData, highlightState);
      const roles = [...new Set(highlighted.map(entry => entry.role))];
      
      // Alice should have at least one role
      expect(roles.length).toBeGreaterThan(0);
      expect(roles.every(role => ['R', 'A', 'C', 'I'].includes(role))).toBe(true);
    });

    it('should return empty array for non-existent person', () => {
      const highlightState: HighlightState = { selectedPerson: 'NonExistentPerson' };
      const highlighted = getHighlightedConnections(raciData, highlightState);
      
      expect(highlighted).toEqual([]);
    });
  });

  describe('Role Highlighting', () => {
    it('should highlight all connections for a specific role', () => {
      const highlightState: HighlightState = { selectedRole: 'A' };
      const highlighted = getHighlightedConnections(raciData, highlightState);
      
      expect(highlighted.length).toBeGreaterThan(0);
      expect(highlighted.every(entry => entry.role === 'A')).toBe(true);
    });

    it('should highlight all accountable persons', () => {
      const role = 'A';
      const highlightState: HighlightState = { selectedRole: role };
      const highlighted = getHighlightedConnections(raciData, highlightState);
      const accountablePersons = [...new Set(highlighted.map(entry => entry.person))];
      
      expect(accountablePersons.length).toBeGreaterThan(0);
      expect(highlighted.every(entry => entry.role === 'A')).toBe(true);
    });

    it('should highlight all tasks with accountable persons', () => {
      const role = 'A';
      const highlightState: HighlightState = { selectedRole: role };
      const highlighted = getHighlightedConnections(raciData, highlightState);
      const accountableTasks = [...new Set(highlighted.map(entry => entry.task))];
      
      expect(accountableTasks.length).toBeGreaterThan(0);
    });

    it('should work for all RACI roles', () => {
      const roles: Array<'R' | 'A' | 'C' | 'I'> = ['R', 'A', 'C', 'I'];
      
      roles.forEach(role => {
        const highlightState: HighlightState = { selectedRole: role };
        const highlighted = getHighlightedConnections(raciData, highlightState);
        
        expect(highlighted.every(entry => entry.role === role)).toBe(true);
      });
    });
  });

  describe('Combined Highlighting', () => {
    it('should highlight specific task-person combination', () => {
      const highlightState: HighlightState = { 
        selectedTask: 'Project Planning', 
        selectedPerson: 'Alice' 
      };
      const highlighted = getHighlightedConnections(raciData, highlightState);
      
      expect(highlighted.length).toBeGreaterThan(0);
      expect(highlighted.every(entry => 
        entry.task === 'Project Planning' && entry.person === 'Alice'
      )).toBe(true);
    });

    it('should highlight specific task-role combination', () => {
      const highlightState: HighlightState = { 
        selectedTask: 'Project Planning', 
        selectedRole: 'A' 
      };
      const highlighted = getHighlightedConnections(raciData, highlightState);
      
      expect(highlighted.length).toBeGreaterThan(0);
      expect(highlighted.every(entry => 
        entry.task === 'Project Planning' && entry.role === 'A'
      )).toBe(true);
    });

    it('should highlight specific person-role combination', () => {
      const highlightState: HighlightState = { 
        selectedPerson: 'Alice', 
        selectedRole: 'A' 
      };
      const highlighted = getHighlightedConnections(raciData, highlightState);
      
      expect(highlighted.length).toBeGreaterThan(0);
      expect(highlighted.every(entry => 
        entry.person === 'Alice' && entry.role === 'A'
      )).toBe(true);
    });

    it('should highlight specific task-person-role combination', () => {
      const highlightState: HighlightState = { 
        selectedTask: 'Project Planning', 
        selectedPerson: 'Alice',
        selectedRole: 'A'
      };
      const highlighted = getHighlightedConnections(raciData, highlightState);
      
      expect(highlighted.length).toBeGreaterThan(0);
      expect(highlighted.every(entry => 
        entry.task === 'Project Planning' && 
        entry.person === 'Alice' && 
        entry.role === 'A'
      )).toBe(true);
    });
  });

  describe('No Highlighting', () => {
    it('should return empty array when no highlighting is selected', () => {
      const highlightState: HighlightState = {};
      const highlighted = getHighlightedConnections(raciData, highlightState);
      
      expect(highlighted).toEqual([]);
    });

    it('should return empty array when all highlight values are undefined', () => {
      const highlightState: HighlightState = {
        selectedTask: undefined,
        selectedPerson: undefined,
        selectedRole: undefined
      };
      const highlighted = getHighlightedConnections(raciData, highlightState);
      
      expect(highlighted).toEqual([]);
    });
  });

  describe('Highlighting Data Integrity', () => {
    it('should maintain data structure in highlighted results', () => {
      const highlightState: HighlightState = { selectedTask: 'Project Planning' };
      const highlighted = getHighlightedConnections(raciData, highlightState);
      
      highlighted.forEach(entry => {
        expect(entry).toHaveProperty('task');
        expect(entry).toHaveProperty('person');
        expect(entry).toHaveProperty('role');
        expect(typeof entry.task).toBe('string');
        expect(typeof entry.person).toBe('string');
        expect(['R', 'A', 'C', 'I']).toContain(entry.role);
      });
    });

    it('should not modify original data during highlighting', () => {
      const originalLength = raciData.length;
      const originalData = [...raciData];
      const highlightState: HighlightState = { selectedTask: 'Project Planning' };
      
      getHighlightedConnections(raciData, highlightState);
      
      expect(raciData.length).toBe(originalLength);
      expect(raciData).toEqual(originalData);
    });

    it('should return valid entries that exist in original data', () => {
      const highlightState: HighlightState = { selectedTask: 'Project Planning' };
      const highlighted = getHighlightedConnections(raciData, highlightState);
      
      highlighted.forEach(entry => {
        const originalEntry = raciData.find(
          original => original.task === entry.task && 
                     original.person === entry.person && 
                     original.role === entry.role
        );
        expect(originalEntry).toBeDefined();
      });
    });
  });

  describe('Highlighting Edge Cases', () => {
    it('should handle empty data array', () => {
      const emptyData: RaciEntry[] = [];
      const highlightState: HighlightState = { selectedTask: 'Project Planning' };
      const highlighted = getHighlightedConnections(emptyData, highlightState);
      
      expect(highlighted).toEqual([]);
    });

    it('should handle null/undefined highlight values', () => {
      const highlightState: HighlightState = { 
        selectedTask: null as any,
        selectedPerson: undefined,
        selectedRole: null as any
      };
      const highlighted = getHighlightedConnections(raciData, highlightState);
      
      expect(highlighted).toEqual([]);
    });

    it('should handle case sensitivity in highlighting', () => {
      const highlightState: HighlightState = { selectedTask: 'project planning' };
      const highlighted = getHighlightedConnections(raciData, highlightState);
      
      // Should not match due to case sensitivity
      expect(highlighted).toEqual([]);
    });
  });

  describe('Highlighting Performance', () => {
    it('should handle large datasets efficiently', () => {
      // Create a large dataset for testing
      const largeData: RaciEntry[] = [];
      const tasks = ['Task1', 'Task2', 'Task3', 'Task4', 'Task5'];
      const persons = ['Person1', 'Person2', 'Person3', 'Person4', 'Person5'];
      const roles: Array<'R' | 'A' | 'C' | 'I'> = ['R', 'A', 'C', 'I'];
      
      for (let i = 0; i < 100; i++) {
        largeData.push({
          task: tasks[i % tasks.length],
          person: persons[i % persons.length],
          role: roles[i % roles.length]
        });
      }
      
      const highlightState: HighlightState = { selectedTask: 'Task1' };
      const startTime = performance.now();
      const highlighted = getHighlightedConnections(largeData, highlightState);
      const endTime = performance.now();
      
      expect(highlighted.length).toBeGreaterThan(0);
      expect(endTime - startTime).toBeLessThan(100); // Should complete in less than 100ms
    });
  });
}); 