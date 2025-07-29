export type RaciRole = 'R' | 'A' | 'C' | 'I';

export interface RaciEntry {
  task: string;
  person: string;
  role: RaciRole;
}

export interface TaskNode {
  id: string;
  task: string;
  x: number;
  y: number;
  fx?: number | null;
  fy?: number | null;
  entries: RaciEntry[];
}

export interface PersonNode {
  id: string;
  person: string;
  x: number;
  y: number;
  fx?: number | null;
  fy?: number | null;
  entries: RaciEntry[];
}

export interface RaciConnection {
  source: string;
  target: string;
  role: RaciRole;
  task: string;
  person: string;
}

export interface HighlightState {
  selectedTask?: string;
  selectedPerson?: string;
  selectedRole?: RaciRole;
} 