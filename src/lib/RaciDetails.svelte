<script lang="ts">
  import type { RaciEntry, HighlightState } from './types';
  import { roleColors, roleLabels, raciData } from './data';

  export let selectedEntry: RaciEntry | null = null;
  export let highlightState: HighlightState = {};

  $: filteredData = getFilteredData();

  function getFilteredData(): RaciEntry[] {
    if (highlightState.selectedTask) {
      return raciData.filter(entry => entry.task === highlightState.selectedTask);
    }
    if (highlightState.selectedPerson) {
      return raciData.filter(entry => entry.person === highlightState.selectedPerson);
    }
    if (highlightState.selectedRole) {
      return raciData.filter(entry => entry.role === highlightState.selectedRole);
    }
    return [];
  }

  function getTitle(): string {
    if (highlightState.selectedTask) {
      return `Task: ${highlightState.selectedTask}`;
    }
    if (highlightState.selectedPerson) {
      return `Person: ${highlightState.selectedPerson}`;
    }
    if (highlightState.selectedRole) {
      return `Role: ${roleLabels[highlightState.selectedRole]}`;
    }
    if (selectedEntry) {
      return `${selectedEntry.task} - ${selectedEntry.person}`;
    }
    return 'RACI Matrix Details';
  }

  function getDescription(): string {
    if (highlightState.selectedTask) {
      return `Shows all persons and their roles for the task "${highlightState.selectedTask}"`;
    }
    if (highlightState.selectedPerson) {
      return `Shows all tasks and roles for "${highlightState.selectedPerson}"`;
    }
    if (highlightState.selectedRole) {
      return `Shows all persons and tasks with the role "${roleLabels[highlightState.selectedRole]}"`;
    }
    if (selectedEntry) {
      return `${selectedEntry.person} is ${roleLabels[selectedEntry.role].toLowerCase()} for ${selectedEntry.task}`;
    }
    return 'Click on a node or connection for details';
  }
</script>

<div class="details">
  <h3>{getTitle()}</h3>
  <p class="description">{getDescription()}</p>
  
  {#if selectedEntry}
    <div class="selected-entry">
      <div class="entry-card">
        <div class="role-badge" style="background-color: {roleColors[selectedEntry.role]}">
          {selectedEntry.role}
        </div>
        <div class="entry-info">
          <div class="entry-person">{selectedEntry.person}</div>
          <div class="entry-task">{selectedEntry.task}</div>
          <div class="entry-role">{roleLabels[selectedEntry.role]}</div>
        </div>
      </div>
    </div>
  {/if}
  
  {#if filteredData.length > 0}
    <div class="filtered-entries">
      <h4>Filtered Entries ({filteredData.length})</h4>
      <div class="entries-list">
        {#each filteredData as entry}
          <div class="entry-item">
            <div class="role-indicator" style="background-color: {roleColors[entry.role]}">
              {entry.role}
            </div>
            <div class="entry-details">
              <div class="entry-person">{entry.person}</div>
              <div class="entry-task">{entry.task}</div>
            </div>
          </div>
        {/each}
      </div>
    </div>
  {/if}
  
  {#if !selectedEntry && !highlightState.selectedTask && !highlightState.selectedPerson && !highlightState.selectedRole}
            <div class="instructions">
          <h4>Interaction</h4>
          <ul>
            <li>Click on a <strong>task node</strong> (blue rectangle) to see all associated persons</li>
            <li>Click on a <strong>person node</strong> (green) to see all associated tasks</li>
            <li>Use the "Reset" button to remove all highlights</li>
            <li><strong>Zoom & Pan:</strong> Mouse wheel to zoom, drag to move</li>
            <li>Use "Reset Zoom" to return to the default view</li>
            <li><strong>Move nodes:</strong> All nodes are fully movable</li>
            <li><strong>Filter:</strong> Search for tasks or persons in the filter field</li>
            <li><strong>Role identification:</strong> Colored connection lines show the RACI roles</li>
          </ul>
        </div>
  {/if}
</div>

<style>
  .details {
    background: white;
    border-radius: 0.5rem;
    padding: 1rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    min-width: 300px;
    max-height: 400px;
    overflow-y: auto;
  }

  .details h3 {
    margin: 0 0 0.5rem 0;
    color: #1e293b;
    font-size: 1rem;
    font-weight: 600;
  }

  .description {
    margin: 0 0 1rem 0;
    color: #6b7280;
    font-size: 0.875rem;
    line-height: 1.4;
  }

  .selected-entry {
    margin-bottom: 1rem;
  }

  .entry-card {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem;
    background: #f8fafc;
    border-radius: 0.375rem;
    border-left: 4px solid #3b82f6;
  }

  .role-badge {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: bold;
    font-size: 0.875rem;
  }

  .entry-info {
    flex: 1;
  }

  .entry-person {
    font-weight: 600;
    color: #1e293b;
    font-size: 0.875rem;
  }

  .entry-task {
    color: #374151;
    font-size: 0.75rem;
  }

  .entry-role {
    color: #6b7280;
    font-size: 0.75rem;
    font-style: italic;
  }

  .filtered-entries {
    margin-top: 1rem;
  }

  .filtered-entries h4 {
    margin: 0 0 0.75rem 0;
    color: #374151;
    font-size: 0.875rem;
    font-weight: 500;
  }

  .entries-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .entry-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem;
    background: #f9fafb;
    border-radius: 0.25rem;
    border: 1px solid #e5e7eb;
  }

  .role-indicator {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: bold;
    font-size: 0.75rem;
  }

  .entry-details {
    flex: 1;
  }

  .instructions {
    margin-top: 1rem;
    padding-top: 1rem;
    border-top: 1px solid #e5e7eb;
  }

  .instructions h4 {
    margin: 0 0 0.75rem 0;
    color: #374151;
    font-size: 0.875rem;
    font-weight: 500;
  }

  .instructions ul {
    margin: 0;
    padding-left: 1rem;
    color: #6b7280;
    font-size: 0.75rem;
    line-height: 1.5;
  }

  .instructions li {
    margin-bottom: 0.25rem;
  }

  .instructions strong {
    color: #374151;
  }
</style> 