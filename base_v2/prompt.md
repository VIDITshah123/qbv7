create puppeteer test cases in a test folder for the entire application. It should have separate folders for each module. The test scripts should get test data from csv files that should be stored along with the test scripts. The screenshots should be placed in the screenshot folder inside test. The file naming convention should show which test was run and whether the test failed or passed. start with test cases for authentication module

create a parent test script that will browse through test folder and will execute all the test scripts within it

create test scripts and test data for create , edit , view and delete users

create test scripts and test data for create , edit , view and delete roles
create test scripts and test data for create , edit , view and delete permissions

create test scripts and test data for assign and view roles to users 

create test scripts and test data for assign and view permissions to roles 
create test scripts and test data for adding features to feature toggle and enabling and disabling feature toggles

test the sidebar and navbar for all menu items and ensure that the links are connected to the right pages. 

run all the tests with @run-all-tests.js , look for any errors and fix them so that all the test cases pass.


On the edit user page , the role names are not visible

create test script for bulk upload user 

Add a toggle button to show active users only or All users in @userlist.js

@UserList.js the search bar should perform search on user first name, last name, email, phone number and role 
create a script in tools folder that will take a csv file as input with 4 columns - Role, Menu, submenu, url. This should then create a file application_sidebar.js in same folder as @sidebar.js src/components/common folder. if not already present and replace the file content if already present. These menu items should be appended to existing menu items in sidebar.js . The Menu and submenu should be added to specified roles only. If a menu is to be added for all roles, it will be defined in csv with role allRoles
create a script that will create module structure to add new modules


enhance users, roles, user-roles, permissions, navigation test scripts to use @test-helpers.js to login successfully before progressing with testing the functionality. 

Refer to @Sidebar.js  and get icon and permission information for menu items in @application_sidebar.js and enhance the code of @application_sidebar.js