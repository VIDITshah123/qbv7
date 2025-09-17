# Sidebar Management

This document outlines the process for managing the application's sidebar navigation. The sidebar is dynamically generated from a CSV file, making it easy to update without changing any code.

## How It Works

The sidebar's structure is defined in `tools/sidebar_data.csv`. A script, `tools/generate_sidebar.js`, reads this CSV and generates the final configuration file at `frontend/src/components/common/application_sidebar.js`. The `Sidebar.js` component then uses this configuration to render the navigation menu based on the current user's roles.

## Steps to Modify the Sidebar

1.  **Edit the CSV File**: Open `tools/sidebar_data.csv` and make your desired changes. The columns are:
    *   `Role`: The user role that will see the menu item (`Admin`, `Director`, `Manager`, or `allRoles` for everyone).
    *   `Menu`: The name of the main menu item.
    *   `Submenu`: The name of a submenu item (leave blank for top-level menu items).
    *   `URL`: The navigation path for the menu or submenu item.

2.  **Generate the Configuration**: After saving your changes to the CSV, run the following command from the project's root directory:

    ```bash
    node tools/generate_sidebar.js tools/sidebar_data.csv
    ```

    This will overwrite the existing `application_sidebar.js` with your new configuration.

3.  **Verify in the Application**: Refresh the application in your browser. The sidebar should now reflect the changes you made.
