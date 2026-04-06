# XAMPP Setup Instructions for BranchSync Operations

This folder contains the backend files needed to run the project locally using XAMPP (Apache/MySQL).

## 1. Database Setup
1. Open **XAMPP Control Panel** and start **Apache** and **MySQL**.
2. Go to `http://localhost/phpmyadmin`.
3. Create a new database named `branch_sync`.
4. Click on the `branch_sync` database, go to the **Import** tab.
5. Choose the `database.sql` file from this folder and click **Go**.

## 2. Backend Setup
1. Copy `db.php` and `api.php` into your XAMPP `htdocs` folder (e.g., `C:\xampp\htdocs\branchsync\`).
2. Ensure the database connection details in `db.php` match your XAMPP settings (default is `root` with no password).

## 3. Frontend Setup
1. In your React project, update the API base URL to point to your local XAMPP server:
   ```typescript
   const API_BASE_URL = 'http://localhost/branchsync/api.php';
   ```
2. Build the React project using `npm run build`.
3. Copy the contents of the `dist` folder into your XAMPP `htdocs\branchsync\` folder.

## 4. Access the App
Open your browser and navigate to `http://localhost/branchsync/index.html`.

---
**Note:** The current React app is configured to work with the Express server in the AI Studio preview. To use the PHP backend, you will need to update the `fetch` calls in `App.tsx`.
