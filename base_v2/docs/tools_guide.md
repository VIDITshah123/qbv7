# Developer Tools Guide

This document provides an overview of the command-line tools available in the `/tools` directory. These scripts are designed to automate common development tasks.

---

## 1. Create Module (`create_module.js`)

**Purpose**:
This script scaffolds a new module structure within the `/modules` directory, creating the necessary folders and placeholder files for both frontend and backend development.

**Usage**:
To create a new module, run the following command from the project's root directory, replacing `<ModuleName>` with the desired name for your module.

```bash
node tools/create_module.js <ModuleName>
```

**Example**:
```bash
node tools/create_module.js Workflow
```

**Generated Structure**:
-   `/modules/Workflow/backend/controllers`
-   `/modules/Workflow/backend/models`
-   `/modules/Workflow/backend/routes`
-   `/modules/Workflow/backend/services`
-   `/modules/Workflow/backend/index.js`
-   `/modules/Workflow/frontend/components`
-   `/modules/Workflow/frontend/pages`
-   `/modules/Workflow/frontend/services`
-   `/modules/Workflow/frontend/index.js`
-   `/modules/Workflow/README.md`

---

## 2. Generate Sidebar (`generate_sidebar.js`)

**Purpose**:
This script generates a sidebar configuration file (`application_sidebar.js`) based on a CSV input. This allows for easy management of the application's navigation without modifying the source code.

**Usage**:
Provide the path to a CSV file containing the sidebar structure. The script will process the CSV and create or overwrite the configuration file.

```bash
node tools/generate_sidebar.js <path_to_csv_file>
```

**Example**:
```bash
node tools/generate_sidebar.js tools/sidebar_data.csv
```

**CSV Format**:
The CSV file must contain the following columns:
-   `Role`: The user role that can see the menu (`Admin`, `Director`, `allRoles`, etc.).
-   `Menu`: The name of the top-level menu item.
-   `Submenu`: The name of the sub-menu item. Leave blank for a top-level link.
-   `URL`: The path for the navigation link.

---

## 3. First Run Setup (`firstrun.sh`)

**Purpose**:
This shell script is designed to set up a new instance of the application from the base project. It copies the necessary files, renames the database, configures ports, and installs all dependencies.

**Usage**:
Run the script from the directory containing the base project and provide a name for the new application instance.

```bash
./tools/firstrun.sh <application_name>
```

**Example**:
```bash
./tools/firstrun.sh MyNewApp
```

**Actions Performed**:
1.  Copies the project files to a new directory (`../MyNewApp`).
2.  Renames the database file and updates all references.
3.  Assigns new frontend and backend ports to avoid conflicts.
4.  Installs `npm` dependencies for the root, frontend, and backend.
5.  Starts the application.
