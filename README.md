# RACI Matrix Visualization

An interactive visualization of a RACI matrix, developed with Svelte, TypeScript and D3.js.

## 📸 Screenshots

### Overview - All Tasks and Persons
![Overview](https://raw.githubusercontent.com/MarlonSchultz/raci-matrix-visualisation/main/Demo_Overview.png)
*Complete RACI matrix showing all tasks (blue rectangles) and persons (green circles) with their connections*

### Highlighted Person with Details
![Person Details](https://raw.githubusercontent.com/MarlonSchultz/raci-matrix-visualisation/main/Demo_detail.png)
*Detailed view when clicking on a person node, showing all associated tasks and roles*

### Filtered View for a Person
![Filtered View](https://raw.githubusercontent.com/MarlonSchultz/raci-matrix-visualisation/main/Demo_filtered_person.png)
*Filtered view showing only tasks and connections for a specific person*

## 🎯 Features

- **Interactive Visualization**: Node-based representation of tasks and persons
- **Color-coded Roles**: 
  - 🔵 **A** (Accountable) - Blue
  - 🟢 **R** (Responsible) - Green
  - 🟠 **C** (Consulted) - Orange
  - ⚫ **I** (Informed) - Gray
- **Interactive Highlights**: Click on nodes or connections for detailed views
- **Export Functions**: CSV, JSON and HTML export
- **Data Editor**: Built-in JSON editor for modifying RACI data
- **Responsive Design**: Works on different screen sizes
- **TypeScript**: Fully typed for better maintainability

## 🚀 Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm run test

# Build for production
npm run build
```

## 📊 Usage

### Interactions

1. **Task Nodes** (blue): Click to see all associated persons
2. **Person Nodes** (green): Click to see all associated tasks
3. **Role Indicators** (colored dots): Click for detailed information
4. **Reset**: Removes all highlights

### Export

- **CSV Export**: Exports the matrix as a CSV file
- **JSON Export**: Exports the data as JSON
- **HTML Export**: Exports a formatted HTML table

### Data Editor

- **Edit Data**: Click the "Edit Data" button to open the JSON editor
- **Real-time Validation**: JSON syntax and structure validation
- **Format JSON**: Automatically format and validate JSON
- **Add Sample Entry**: Quick way to add new entries
- **Reset**: Revert to original data

## 🏗️ Project Structure

```
src/
├── lib/
│   ├── types.ts              # TypeScript types
│   ├── data.ts               # Sample data and configuration
│   ├── RaciMatrix.svelte     # Main component
│   ├── RaciLegend.svelte     # Legend component
│   ├── RaciDetails.svelte    # Details component
│   ├── RaciEditor.svelte     # JSON editor component
│   ├── exportUtils.ts        # Export functions
│   └── __tests__/            # Unit tests
├── routes/
│   └── +page.svelte          # Main page
└── test-setup.ts             # Test configuration
```

## 🧪 Tests

The project contains comprehensive tests:

- **Unit Tests**: Testing data structures and logic
- **Component Tests**: Testing Svelte components
- **Integration Tests**: Testing interactions

```bash
# Run all tests
npm run test

# Tests in watch mode
npm run test:watch

# Test coverage
npm run test:coverage
```

## 📝 Data Structure

```typescript
interface RaciEntry {
  task: string;    // Name of the task
  person: string;  // Name of the person
  role: RaciRole;  // RACI role (R, A, C, I)
}

type RaciRole = 'R' | 'A' | 'C' | 'I';
```

## 🎨 Customization

### Adding New Data

Edit `src/lib/data.ts`:

```typescript
export const raciData: RaciEntry[] = [
  { task: "New Task", person: "New Person", role: "A" },
  // ... more entries
];
```

### Customizing Colors

```typescript
export const roleColors = {
  'A': '#3B82F6', // Blue
  'R': '#10B981', // Green
  'C': '#F59E0B', // Orange
  'I': '#6B7280'  // Gray
};
```

## 🔧 Technologies

- **Svelte**: Frontend framework
- **TypeScript**: Type safety
- **D3.js**: Data visualization
- **Vitest**: Testing framework
- **Testing Library**: Component tests

## 📄 License

MIT License

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a pull request

## 📞 Support

For questions or issues, create an issue in the repository.
