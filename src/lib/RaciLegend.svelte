<script lang="ts">
  import { roleColors, roleLabels } from './data';
  import type { RaciRole } from './types';

  const roles: RaciRole[] = ['A', 'R', 'C', 'I'];
</script>

<div class="legend">
  <h3>RACI Roles</h3>
  <div class="legend-items">
    {#each roles as role}
      <div class="legend-item">
        <div class="color-indicator" style="background-color: {roleColors[role]}"></div>
        <div class="legend-text">
          <span class="role-code">{role}</span>
          <span class="role-label">{roleLabels[role]}</span>
        </div>
      </div>
    {/each}
  </div>
  
  <div class="node-legend">
    <h4>Nodes</h4>
    <div class="node-types">
      <div class="node-type">
        <div class="node-indicator task-node"></div>
        <span>Tasks</span>
      </div>
      <div class="node-type">
        <div class="node-indicator person-node"></div>
        <span>Persons</span>
      </div>
    </div>
  </div>
</div>

<style>
  .legend {
    background: white;
    border-radius: 0.5rem;
    padding: 1rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    min-width: 200px;
  }

  .legend h3 {
    margin: 0 0 1rem 0;
    color: #1e293b;
    font-size: 1rem;
    font-weight: 600;
  }

  .legend h4 {
    margin: 1rem 0 0.5rem 0;
    color: #374151;
    font-size: 0.875rem;
    font-weight: 500;
  }

  .legend-items {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .legend-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .color-indicator {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    border: 2px solid white;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  }

  .legend-text {
    display: flex;
    flex-direction: column;
  }

  .role-code {
    font-weight: bold;
    color: #1e293b;
    font-size: 0.875rem;
  }

  .role-label {
    color: #6b7280;
    font-size: 0.75rem;
  }

  .node-legend {
    margin-top: 1rem;
    padding-top: 1rem;
    border-top: 1px solid #e5e7eb;
  }

  .node-types {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .node-type {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .node-indicator {
    width: 20px;
    height: 20px;
    border: 2px solid white;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  }

  .node-indicator.task-node {
    background: #4F46E5;
    border-radius: 4px;
    width: 32px;
    height: 16px;
  }

  .node-indicator.person-node {
    background: #059669;
    border-radius: 50%;
  }
</style> 