const fs = require('fs');
const path = require('path');

/**
 * This script scaffolds a new module structure within the /modules directory.
 *
 * Usage: node tools/create_module.js <ModuleName>
 */

// --- CONFIGURATION ---
const moduleName = process.argv[2];
const modulesDir = path.join(__dirname, '..', 'modules');

// --- VALIDATION ---
if (!moduleName) {
  console.error('Error: Please provide a name for the new module.');
  console.error('Usage: node tools/create_module.js <ModuleName>');
  process.exit(1);
}

const modulePath = path.join(modulesDir, moduleName);

if (fs.existsSync(modulePath)) {
  console.error(`Error: A module named "${moduleName}" already exists.`);
  process.exit(1);
}

// --- SCRIPT LOGIC ---

/**
 * Creates the directory structure for the new module.
 */
const createDirectoryStructure = () => {
  console.log(`Creating module structure for "${moduleName}"...`);

  const dirsToCreate = [
    path.join(modulePath, 'backend', 'controllers'),
    path.join(modulePath, 'backend', 'models'),
    path.join(modulePath, 'backend', 'routes'),
    path.join(modulePath, 'backend', 'services'),
    path.join(modulePath, 'frontend', 'components'),
    path.join(modulePath, 'frontend', 'pages'),
    path.join(modulePath, 'frontend', 'services'),
  ];

  dirsToCreate.forEach(dir => {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`  Created directory: ${dir}`);
  });
};

/**
 * Creates placeholder files for the new module.
 */
const createPlaceholderFiles = () => {
  const filesToCreate = {
    [path.join(modulePath, 'backend', 'index.js')]: `// Main entry point for the ${moduleName} backend module\n\nconst router = require('express').Router();\n\n// Add module routes here\n// router.use('/my-route', require('./routes/my-route'));\n\nmodule.exports = {\n  router,\n  init: async () => {\n    console.log('Initializing ${moduleName} module...');\n    // Add any module initialization logic here\n  }\n};`,
    [path.join(modulePath, 'frontend', 'index.js')]: `// Main entry point for the ${moduleName} frontend module\n\n// Export components, pages, etc.\nconsole.log('${moduleName} module loaded.');`,
    [path.join(modulePath, 'README.md')]: `# ${moduleName} Module\n\nThis module handles...`
  };

  Object.entries(filesToCreate).forEach(([filePath, content]) => {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`  Created file: ${filePath}`);
  });
};

/**
 * Main function to run the script.
 */
const main = () => {
  createDirectoryStructure();
  createPlaceholderFiles();
  console.log(`\nSuccessfully created the "${moduleName}" module.`);
  console.log('Next steps:');
  console.log(`1. Implement the backend logic in /modules/${moduleName}/backend`);
  console.log(`2. Create the frontend components in /modules/${moduleName}/frontend`);
  console.log(`3. Register the module's backend router in /backend/app.js`);
};

// --- EXECUTION ---
main();
