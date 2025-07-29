<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import type { RaciEntry } from './types';
  import { roleLabels } from './data';

  export let data: RaciEntry[] = [];
  export let visible = false;

  const dispatch = createEventDispatcher<{
    save: RaciEntry[];
    cancel: void;
  }>();

  let jsonText = '';
  let errorMessage = '';
  let isValid = true;

  // Initialize JSON text when data changes
  $: if (data && visible) {
    jsonText = JSON.stringify(data, null, 2);
    errorMessage = '';
    isValid = true;
  }

  function validateJson(text: string): boolean {
    try {
      const parsed = JSON.parse(text);
      
      // Validate structure
      if (!Array.isArray(parsed)) {
        errorMessage = 'Data must be an array';
        return false;
      }

      // Validate each entry
      for (let i = 0; i < parsed.length; i++) {
        const entry = parsed[i];
        if (!entry || typeof entry !== 'object') {
          errorMessage = `Entry ${i + 1} must be an object`;
          return false;
        }

        if (!entry.task || typeof entry.task !== 'string') {
          errorMessage = `Entry ${i + 1} must have a valid 'task' string property`;
          return false;
        }

        if (!entry.person || typeof entry.person !== 'string') {
          errorMessage = `Entry ${i + 1} must have a valid 'person' string property`;
          return false;
        }

        if (!entry.role || !['R', 'A', 'C', 'I'].includes(entry.role)) {
          errorMessage = `Entry ${i + 1} must have a valid 'role' property (R, A, C, or I)`;
          return false;
        }
      }

      errorMessage = '';
      return true;
    } catch (error) {
      errorMessage = `Invalid JSON: ${error instanceof Error ? error.message : 'Unknown error'}`;
      return false;
    }
  }

  function handleJsonChange(event: Event) {
    const target = event.target as HTMLTextAreaElement;
    jsonText = target.value;
    isValid = validateJson(jsonText);
  }

  function handleSave() {
    if (!isValid) return;

    try {
      const parsedData = JSON.parse(jsonText) as RaciEntry[];
      dispatch('save', parsedData);
    } catch (error) {
      errorMessage = `Failed to parse JSON: ${error instanceof Error ? error.message : 'Unknown error'}`;
    }
  }

  function handleCancel() {
    dispatch('cancel');
  }

  function handleReset() {
    jsonText = JSON.stringify(data, null, 2);
    errorMessage = '';
    isValid = true;
  }

  function addSampleEntry() {
    const sampleEntry: RaciEntry = {
      task: "New Task",
      person: "New Person",
      role: "R"
    };

    let currentData: RaciEntry[];
    try {
      currentData = jsonText ? JSON.parse(jsonText) : [];
    } catch {
      currentData = [];
    }

    currentData.push(sampleEntry);
    jsonText = JSON.stringify(currentData, null, 2);
    isValid = validateJson(jsonText);
  }

  function formatJson() {
    try {
      const parsed = JSON.parse(jsonText);
      jsonText = JSON.stringify(parsed, null, 2);
      isValid = validateJson(jsonText);
    } catch (error) {
      errorMessage = `Cannot format invalid JSON: ${error instanceof Error ? error.message : 'Unknown error'}`;
    }
  }
</script>

{#if visible}
  <div class="editor-overlay">
    <div class="editor-modal">
      <div class="editor-header">
        <h2>RACI Matrix Editor</h2>
        <div class="editor-actions">
          <button class="btn btn-secondary" on:click={formatJson} disabled={!jsonText.trim()}>
            Format JSON
          </button>
          <button class="btn btn-secondary" on:click={addSampleEntry}>
            Add Sample Entry
          </button>
          <button class="btn btn-secondary" on:click={handleReset}>
            Reset
          </button>
        </div>
      </div>

      <div class="editor-content">
        <div class="editor-info">
          <h3>Data Structure</h3>
          <p>Each entry should have the following structure:</p>
          <pre>{`{
  "task": "Task Name",
  "person": "Person Name", 
  "role": "R" | "A" | "C" | "I"
}`}</pre>
          
          <h4>RACI Roles:</h4>
          <ul>
            <li><strong>R</strong> - {roleLabels.R} (Green)</li>
            <li><strong>A</strong> - {roleLabels.A} (Blue)</li>
            <li><strong>C</strong> - {roleLabels.C} (Orange)</li>
            <li><strong>I</strong> - {roleLabels.I} (Gray)</li>
          </ul>
        </div>

        <div class="json-editor">
          <label for="json-input">JSON Data:</label>
          <textarea
            id="json-input"
            bind:value={jsonText}
            on:input={handleJsonChange}
            placeholder="Enter RACI matrix data as JSON..."
            class:error={!isValid && errorMessage}
          ></textarea>
          
          {#if errorMessage}
            <div class="error-message">
              <strong>Error:</strong> {errorMessage}
            </div>
          {/if}
          
          {#if isValid && jsonText.trim()}
            <div class="success-message">
              ✓ Valid JSON structure
            </div>
          {/if}
        </div>
      </div>

      <div class="editor-footer">
        <button class="btn btn-primary" on:click={handleSave} disabled={!isValid}>
          Save Changes
        </button>
        <button class="btn btn-secondary" on:click={handleCancel}>
          Cancel
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .editor-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 20px;
  }

  .editor-modal {
    background: white;
    border-radius: 8px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
    max-width: 90vw;
    max-height: 90vh;
    width: 800px;
    display: flex;
    flex-direction: column;
  }

  .editor-header {
    padding: 20px;
    border-bottom: 1px solid #e5e7eb;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .editor-header h2 {
    margin: 0;
    color: #1f2937;
    font-size: 1.5rem;
  }

  .editor-actions {
    display: flex;
    gap: 10px;
  }

  .editor-content {
    flex: 1;
    display: flex;
    overflow: hidden;
  }

  .editor-info {
    width: 300px;
    padding: 20px;
    background-color: #f9fafb;
    border-right: 1px solid #e5e7eb;
    overflow-y: auto;
  }

  .editor-info h3 {
    margin: 0 0 15px 0;
    color: #1f2937;
    font-size: 1.1rem;
  }

  .editor-info h4 {
    margin: 20px 0 10px 0;
    color: #374151;
    font-size: 1rem;
  }

  .editor-info p {
    margin: 0 0 15px 0;
    color: #6b7280;
    font-size: 0.9rem;
  }

  .editor-info pre {
    background-color: #1f2937;
    color: #f9fafb;
    padding: 15px;
    border-radius: 6px;
    font-size: 0.85rem;
    margin: 10px 0;
    overflow-x: auto;
  }

  .editor-info ul {
    margin: 0;
    padding-left: 20px;
    color: #6b7280;
    font-size: 0.9rem;
  }

  .editor-info li {
    margin: 5px 0;
  }

  .json-editor {
    flex: 1;
    padding: 20px;
    display: flex;
    flex-direction: column;
  }

  .json-editor label {
    font-weight: 600;
    color: #374151;
    margin-bottom: 10px;
    display: block;
  }

  .json-editor textarea {
    flex: 1;
    min-height: 400px;
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    font-size: 14px;
    line-height: 1.5;
    padding: 15px;
    border: 2px solid #d1d5db;
    border-radius: 6px;
    resize: vertical;
    outline: none;
    transition: border-color 0.2s;
  }

  .json-editor textarea:focus {
    border-color: #3b82f6;
  }

  .json-editor textarea.error {
    border-color: #ef4444;
    background-color: #fef2f2;
  }

  .error-message {
    background-color: #fef2f2;
    color: #dc2626;
    padding: 10px;
    border-radius: 6px;
    margin-top: 10px;
    font-size: 0.9rem;
    border: 1px solid #fecaca;
  }

  .success-message {
    background-color: #f0fdf4;
    color: #16a34a;
    padding: 10px;
    border-radius: 6px;
    margin-top: 10px;
    font-size: 0.9rem;
    border: 1px solid #bbf7d0;
  }

  .editor-footer {
    padding: 20px;
    border-top: 1px solid #e5e7eb;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  }

  .btn {
    padding: 10px 20px;
    border: none;
    border-radius: 6px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    font-size: 0.9rem;
  }

  .btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .btn-primary {
    background-color: #3b82f6;
    color: white;
  }

  .btn-primary:hover:not(:disabled) {
    background-color: #2563eb;
  }

  .btn-secondary {
    background-color: #f3f4f6;
    color: #374151;
    border: 1px solid #d1d5db;
  }

  .btn-secondary:hover:not(:disabled) {
    background-color: #e5e7eb;
  }

  @media (max-width: 768px) {
    .editor-content {
      flex-direction: column;
    }

    .editor-info {
      width: auto;
      border-right: none;
      border-bottom: 1px solid #e5e7eb;
    }

    .editor-actions {
      flex-direction: column;
      gap: 5px;
    }

    .editor-header {
      flex-direction: column;
      gap: 15px;
      align-items: stretch;
    }
  }
</style> 