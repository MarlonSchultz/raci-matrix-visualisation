import type { RaciEntry } from './types';

export const raciData: RaciEntry[] = [
  // Project Planning
  { task: "Project Planning", person: "Alice", role: "A" },
  { task: "Project Planning", person: "Bob", role: "R" },
  { task: "Project Planning", person: "Carol", role: "I" },
  { task: "Project Planning", person: "David", role: "C" },
  
  // Budget Approval
  { task: "Budget Approval", person: "Alice", role: "A" },
  { task: "Budget Approval", person: "Bob", role: "R" },
  { task: "Budget Approval", person: "Carol", role: "C" },
  { task: "Budget Approval", person: "David", role: "I" },
  
  // Technical Implementation
  { task: "Technical Implementation", person: "Bob", role: "A" },
  { task: "Technical Implementation", person: "Carol", role: "R" },
  { task: "Technical Implementation", person: "David", role: "R" },
  { task: "Technical Implementation", person: "Alice", role: "I" },
  
  // Quality Assurance
  { task: "Quality Assurance", person: "Carol", role: "A" },
  { task: "Quality Assurance", person: "David", role: "R" },
  { task: "Quality Assurance", person: "Bob", role: "C" },
  { task: "Quality Assurance", person: "Alice", role: "I" },
  
  // Project Completion
  { task: "Project Completion", person: "Alice", role: "A" },
  { task: "Project Completion", person: "Bob", role: "R" },
  { task: "Project Completion", person: "Carol", role: "C" },
  { task: "Project Completion", person: "David", role: "I" }
];

export const roleColors = {
  'A': '#3B82F6', // Blue
  'R': '#10B981', // Green
  'C': '#F59E0B', // Orange
  'I': '#6B7280'  // Gray
};

export const roleLabels = {
  'A': 'Accountable',
  'R': 'Responsible',
  'C': 'Consulted',
  'I': 'Informed'
}; 