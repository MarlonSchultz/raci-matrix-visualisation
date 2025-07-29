<script lang="ts">
  import { onMount } from 'svelte';
  import * as d3 from 'd3';
  import type { RaciEntry, TaskNode, PersonNode, RaciConnection, HighlightState } from './types';
  import { raciData, roleColors, roleLabels } from './data';
  import RaciLegend from './RaciLegend.svelte';
  import RaciDetails from './RaciDetails.svelte';
  import RaciEditor from './RaciEditor.svelte';
  import { exportMatrixAsCSV, exportMatrixAsJSON, exportMatrixAsHTML } from './exportUtils';

  export let data: RaciEntry[] = raciData;

  let svg: SVGSVGElement;
  let container: HTMLDivElement;
  let zoomContainer: SVGGElement;
  
  let taskNodes: TaskNode[] = [];
  let personNodes: PersonNode[] = [];
  let connections: RaciConnection[] = [];
  let highlightState: HighlightState = {};
  let selectedEntry: RaciEntry | null = null;
  let taskFilter = '';
  let filteredData: RaciEntry[] = data;
  let showEditor = false;

  // D3 Force Simulation
  let simulation: d3.Simulation<any, undefined>;
  let zoom: d3.ZoomBehavior<SVGSVGElement, unknown>;

  $: if (data && svg) {
    initializeMatrix();
  }

  $: filteredData = taskFilter 
    ? data.filter(entry => 
        entry.task.toLowerCase().includes(taskFilter.toLowerCase()) ||
        entry.person.toLowerCase().includes(taskFilter.toLowerCase())
      )
    : data;

  $: if (svg && filteredData) {
    initializeMatrix();
  }

  function initializeMatrix() {
    if (!svg || !filteredData || !zoomContainer) return;

    // Clear previous content
    d3.select(zoomContainer).selectAll('*').remove();

    // Extract unique tasks and persons from filtered data
    const tasks = [...new Set(filteredData.map(d => d.task))];
    const persons = [...new Set(filteredData.map(d => d.person))];

    // Create nodes
    taskNodes = tasks.map((task, i) => ({
      id: `task-${task}`,
      task,
      x: 0,
      y: 0,
      entries: filteredData.filter(d => d.task === task)
    }));

    personNodes = persons.map((person, i) => ({
      id: `person-${person}`,
      person,
      x: 0,
      y: 0,
      entries: filteredData.filter(d => d.person === person)
    }));

    // Create connections
    connections = filteredData.map(entry => ({
      source: `task-${entry.task}`,
      target: `person-${entry.person}`,
      role: entry.role,
      task: entry.task,
      person: entry.person
    }));

    // Setup zoom behavior
    zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        d3.select(zoomContainer).attr('transform', event.transform);
      });

    d3.select(svg).call(zoom);

    // Setup D3 force simulation with matrix layout
    const width = Math.max(800, container.clientWidth);
    const height = Math.max(600, container.clientHeight);
    
    // Position tasks at the top in a row - fully draggable
    const taskSpacing = width / (taskNodes.length + 1);
    taskNodes.forEach((node, i) => {
      node.x = taskSpacing * (i + 1);
      node.y = 100;
      // Fully draggable
    });
    
    // Position persons in the middle area - fully draggable
    const personSpacing = width / (personNodes.length + 1);
    personNodes.forEach((node, i) => {
      node.x = personSpacing * (i + 1);
      node.y = height / 2; // Start in the middle
      // Fully draggable
    });

    simulation = d3.forceSimulation([...taskNodes, ...personNodes])
      .force('link', d3.forceLink(connections).id((d: any) => d.id).distance(100))
      .force('charge', d3.forceManyBody().strength(-150)) // Light repulsion
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius((d: any) => {
        if (d.task) {
          // For task rectangles, calculate radius based on text width
          const textWidth = d.task.length * 8; // Approximate character width
          const rectWidth = Math.max(80, textWidth + 20);
          return Math.max(50, rectWidth / 2 + 10); // Ensure minimum radius
        }
        return 40; // For person circles
      }))
      .on('tick', ticked);

    function ticked() {
      // Update node positions
      d3.select(zoomContainer).selectAll('.node')
        .style('transform', (d: any) => `translate(${d.x}px, ${d.y}px)`);

      // Update connection positions
      d3.select(zoomContainer).selectAll('.connection')
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      // Role indicator positions removed
    }

    // Create SVG elements
    const svgElement = d3.select(zoomContainer);

    // Drag functions
    function dragstarted(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: any, d: any) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    // Add connections
    svgElement.selectAll('.connection')
      .data(connections)
      .enter()
      .append('line')
      .attr('class', 'connection')
      .attr('stroke', (d: RaciConnection) => roleColors[d.role])
      .attr('stroke-width', 2)
      .attr('opacity', 0.6);

    // Add task nodes
    const taskGroups = svgElement.selectAll('.task-node')
      .data(taskNodes)
      .enter()
      .append('g')
      .attr('class', 'task-node node')
      .style('cursor', 'pointer')
      .call(d3.drag<any, TaskNode>()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended))
      .on('click', (event, d: TaskNode) => {
        highlightState = { selectedTask: d.task };
        selectedEntry = null;
        highlightConnections();
      });

    // Create temporary text element to measure text width
    const tempText = svgElement.append('text')
      .attr('class', 'temp-text')
      .style('visibility', 'hidden')
      .style('font-size', '12px')
      .style('font-weight', 'bold');

    taskGroups.each(function(d: TaskNode) {
      const group = d3.select(this);
      
      // Measure text width
      const textWidth = tempText.text(d.task).node()?.getBBox().width || 80;
      const rectWidth = Math.max(80, textWidth + 20); // Minimum 80px, add 20px padding
      const rectHeight = 40;
      
      group.append('rect')
        .attr('width', rectWidth)
        .attr('height', rectHeight)
        .attr('x', -rectWidth / 2)
        .attr('y', -rectHeight / 2)
        .attr('rx', 8)
        .attr('ry', 8)
        .attr('fill', '#4F46E5')
        .attr('stroke', '#312E81')
        .attr('stroke-width', 2)
        .attr('filter', 'url(#shadow)');
    });

    // Remove temporary text element
    svgElement.select('.temp-text').remove();

    // Add text to task groups (positioned after rectangles are created)
    taskGroups.each(function(d: TaskNode) {
      const group = d3.select(this);
      group.append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', '0.35em')
        .attr('fill', 'white')
        .attr('font-size', '12px')
        .attr('font-weight', 'bold')
        .text(d.task);
    });

    // Add person nodes
    const personGroups = svgElement.selectAll('.person-node')
      .data(personNodes)
      .enter()
      .append('g')
      .attr('class', 'person-node node')
      .style('cursor', 'pointer')
      .call(d3.drag<any, PersonNode>()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended))
      .on('click', (event, d: PersonNode) => {
        highlightState = { selectedPerson: d.person };
        selectedEntry = null;
        highlightConnections();
      });

    personGroups.append('circle')
      .attr('r', 30)
      .attr('fill', '#059669')
      .attr('stroke', '#047857')
      .attr('stroke-width', 2);

    personGroups.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('fill', 'white')
      .attr('font-size', '11px')
      .attr('font-weight', 'bold')
      .text((d: PersonNode) => d.person);

    // Role indicators removed - colored edges are sufficient for role identification

    // Role labels removed for cleaner visualization
  }

  function highlightConnections() {
    const svgElement = d3.select(zoomContainer);

    // Reset all connections
    svgElement.selectAll('.connection')
      .attr('opacity', 0.2)
      .attr('stroke-width', 1);

    // Role indicators removed

    svgElement.selectAll('.task-node, .person-node')
      .attr('opacity', 0.5);

    // Highlight based on selection
    if (highlightState.selectedTask) {
      const taskConnections = connections.filter(c => c.task === highlightState.selectedTask);
      taskConnections.forEach(conn => {
        svgElement.selectAll('.connection')
          .filter((d: any) => d.task === conn.task && d.person === conn.person)
          .attr('opacity', 1)
          .attr('stroke-width', 3);
      });

      svgElement.selectAll('.task-node')
        .filter((d: any) => d.task === highlightState.selectedTask)
        .attr('opacity', 1);
    }

    if (highlightState.selectedPerson) {
      const personConnections = connections.filter(c => c.person === highlightState.selectedPerson);
      personConnections.forEach(conn => {
        svgElement.selectAll('.connection')
          .filter((d: any) => d.task === conn.task && d.person === conn.person)
          .attr('opacity', 1)
          .attr('stroke-width', 3);
      });

      svgElement.selectAll('.person-node')
        .filter((d: any) => d.person === highlightState.selectedPerson)
        .attr('opacity', 1);
    }

    if (highlightState.selectedRole) {
      const roleConnections = connections.filter(c => c.role === highlightState.selectedRole);
      roleConnections.forEach(conn => {
        svgElement.selectAll('.connection')
          .filter((d: any) => d.task === conn.task && d.person === conn.person)
          .attr('opacity', 1)
          .attr('stroke-width', 3);
      });
    }
  }

  function resetHighlight() {
    highlightState = {};
    selectedEntry = null;
    
    const svgElement = d3.select(zoomContainer);
    svgElement.selectAll('.connection')
      .attr('opacity', 0.6)
      .attr('stroke-width', 2);

    // Role indicators removed

    svgElement.selectAll('.task-node, .person-node')
      .attr('opacity', 1);
  }

  function resetZoom() {
    if (svg && zoom) {
      d3.select(svg).transition().duration(750).call(
        zoom.transform,
        d3.zoomIdentity
      );
    }
  }

  function handleEditorSave(event: CustomEvent<RaciEntry[]>) {
    data = event.detail;
    filteredData = data;
    showEditor = false;
  }

  function handleEditorCancel() {
    showEditor = false;
  }

  onMount(() => {
    if (container) {
      initializeMatrix();
    }
  });
</script>

<div class="raci-matrix" bind:this={container}>
  <div class="header">
    <h1>RACI Matrix Visualization</h1>
    <div class="header-actions">
      <div class="filter-container">
        <input 
          type="text" 
          placeholder="Filter tasks or persons..." 
          bind:value={taskFilter}
          class="filter-input"
        />
        {#if taskFilter}
          <button class="clear-filter-btn" on:click={() => taskFilter = ''}>
            ✕
          </button>
        {/if}
      </div>
      <button class="export-btn" on:click={() => exportMatrixAsCSV(data)}>
        CSV Export
      </button>
      <button class="export-btn" on:click={() => exportMatrixAsJSON(data)}>
        JSON Export
      </button>
      <button class="export-btn" on:click={() => exportMatrixAsHTML(data)}>
        HTML Export
      </button>
      <button class="zoom-btn" on:click={() => resetZoom()}>
        Reset Zoom
      </button>
      <button class="reset-btn" on:click={resetHighlight}>
        Reset
      </button>
      <button class="editor-btn" on:click={() => showEditor = true}>
        Edit Data
      </button>
    </div>
  </div>
  
  <div class="matrix-container">
    <svg bind:this={svg} width="100%" height="100%">
      <defs>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="2" dy="2" stdDeviation="3" flood-color="rgba(0,0,0,0.3)"/>
        </filter>
      </defs>
      <g class="zoom-container" bind:this={zoomContainer}>
        <!-- D3.js will populate this with elements that use these CSS classes -->
        <g class="node"></g>
        <line class="connection"></line>
      </g>
    </svg>
  </div>
  
  <div class="sidebar">
    <RaciLegend />
    <RaciDetails {selectedEntry} {highlightState} />
  </div>
</div>

<RaciEditor 
  data={data} 
  visible={showEditor} 
  on:save={handleEditorSave}
  on:cancel={handleEditorCancel}
/>

<style>
  .raci-matrix {
    display: flex;
    flex-direction: column;
    height: 100vh;
    background: #f8fafc;
  }

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 2rem;
    background: white;
    border-bottom: 1px solid #e2e8f0;
  }

  .header-actions {
    display: flex;
    gap: 0.5rem;
    align-items: center;
  }

  .filter-container {
    position: relative;
    display: flex;
    align-items: center;
  }

  .filter-input {
    padding: 0.5rem 1rem;
    border: 1px solid #d1d5db;
    border-radius: 0.375rem;
    font-size: 0.875rem;
    width: 250px;
    background: white;
    transition: border-color 0.2s;
  }

  .filter-input:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }

  .clear-filter-btn {
    position: absolute;
    right: 0.5rem;
    background: none;
    border: none;
    color: #6b7280;
    cursor: pointer;
    padding: 0.25rem;
    border-radius: 50%;
    font-size: 0.75rem;
    transition: background-color 0.2s;
  }

  .clear-filter-btn:hover {
    background: #f3f4f6;
    color: #374151;
  }

  .export-btn {
    background: #10b981;
    color: white;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 0.375rem;
    cursor: pointer;
    font-weight: 500;
    font-size: 0.875rem;
    transition: background-color 0.2s;
  }

  .export-btn:hover {
    background: #059669;
  }

  .zoom-btn {
    background: #f59e0b;
    color: white;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 0.375rem;
    cursor: pointer;
    font-weight: 500;
    font-size: 0.875rem;
    transition: background-color 0.2s;
  }

  .zoom-btn:hover {
    background: #d97706;
  }

  .header h1 {
    margin: 0;
    color: #1e293b;
    font-size: 1.5rem;
    font-weight: 600;
  }

  .reset-btn {
    background: #3b82f6;
    color: white;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 0.375rem;
    cursor: pointer;
    font-weight: 500;
    transition: background-color 0.2s;
  }

  .reset-btn:hover {
    background: #2563eb;
  }

  .editor-btn {
    background: #8b5cf6;
    color: white;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 0.375rem;
    cursor: pointer;
    font-weight: 500;
    transition: background-color 0.2s;
  }

  .editor-btn:hover {
    background: #7c3aed;
  }

  .matrix-container {
    flex: 1;
    position: relative;
    overflow: hidden;
    background: white;
    border-radius: 0.5rem;
    margin: 1rem;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  }

  svg {
    width: 100%;
    height: 100%;
    cursor: grab;
  }

  svg:active {
    cursor: grabbing;
  }

  .sidebar {
    display: flex;
    gap: 1rem;
    padding: 1rem 2rem;
    background: white;
    border-top: 1px solid #e2e8f0;
  }

  .node {
    transition: opacity 0.3s ease;
  }

  .connection {
    transition: opacity 0.3s ease, stroke-width 0.3s ease;
  }

  /* Role indicator styles removed */
</style> 