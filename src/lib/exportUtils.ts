import type { RaciEntry } from './types';
import { roleLabels } from './data';

export function exportToCSV(data: RaciEntry[]): string {
  const headers = ['Task', 'Person', 'Role', 'Role Description'];
  const rows = data.map(entry => [
    entry.task,
    entry.person,
    entry.role,
    roleLabels[entry.role]
  ]);
  
  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');
  
  return csvContent;
}

export function exportToJSON(data: RaciEntry[]): string {
  return JSON.stringify(data, null, 2);
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportMatrixAsCSV(data: RaciEntry[]): void {
  const csvContent = exportToCSV(data);
  downloadFile(csvContent, 'raci-matrix.csv', 'text/csv');
}

export function exportMatrixAsJSON(data: RaciEntry[]): void {
  const jsonContent = exportToJSON(data);
  downloadFile(jsonContent, 'raci-matrix.json', 'application/json');
}

export function generateMatrixTable(data: RaciEntry[]): string {
  const tasks = [...new Set(data.map(entry => entry.task))];
  const persons = [...new Set(data.map(entry => entry.person))];
  
  let html = '<table border="1" style="border-collapse: collapse; width: 100%;">';
  
  // Header row
  html += '<tr><th style="padding: 8px; background-color: #f3f4f6;">Task</th>';
  persons.forEach(person => {
    html += `<th style="padding: 8px; background-color: #f3f4f6;">${person}</th>`;
  });
  html += '</tr>';
  
  // Data rows
  tasks.forEach(task => {
    html += `<tr><td style="padding: 8px; font-weight: bold;">${task}</td>`;
    persons.forEach(person => {
      const entry = data.find(e => e.task === task && e.person === person);
      const cellContent = entry ? `<span style="color: ${getRoleColor(entry.role)}; font-weight: bold;">${entry.role}</span>` : '';
      html += `<td style="padding: 8px; text-align: center;">${cellContent}</td>`;
    });
    html += '</tr>';
  });
  
  html += '</table>';
  return html;
}

function getRoleColor(role: string): string {
  const colors = {
    'A': '#3B82F6',
    'R': '#10B981',
    'C': '#F59E0B',
    'I': '#6B7280'
  };
  return colors[role as keyof typeof colors] || '#000000';
}

export function exportMatrixAsHTML(data: RaciEntry[]): void {
  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <title>RACI Matrix</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .legend { margin-bottom: 20px; }
        .legend-item { display: inline-block; margin-right: 20px; }
        .legend-color { display: inline-block; width: 20px; height: 20px; border-radius: 50%; margin-right: 5px; }
    </style>
</head>
<body>
    <h1>RACI Matrix</h1>
    <div class="legend">
        <div class="legend-item">
            <span class="legend-color" style="background-color: #3B82F6;"></span>
            <span>A - Accountable</span>
        </div>
        <div class="legend-item">
            <span class="legend-color" style="background-color: #10B981;"></span>
            <span>R - Responsible</span>
        </div>
        <div class="legend-item">
            <span class="legend-color" style="background-color: #F59E0B;"></span>
            <span>C - Consulted</span>
        </div>
        <div class="legend-item">
            <span class="legend-color" style="background-color: #6B7280;"></span>
            <span>I - Informed</span>
        </div>
    </div>
    ${generateMatrixTable(data)}
</body>
</html>`;
  
  downloadFile(htmlContent, 'raci-matrix.html', 'text/html');
} 