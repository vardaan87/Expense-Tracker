# Expense Tracker

A web-based expense tracker built with Node.js, Express, MySQL, and Sequelize. It includes account authentication, expense management, AI-assisted categories, premium features, Cashfree checkout, and a downloadable financial report.

## Features

### Accounts and password recovery

- Sign up with a name, email, and password, or log in with an existing account.
- Passwords are hashed with bcrypt.
- Successful signup and login return a JWT that expires after one day. The browser stores it in `localStorage` and sends it in the `Authorization` header for protected API requests.
- Request a password-reset link by email through Brevo. A reset request can be used once; after a successful reset it is marked inactive.

### Expense tracking

- Add expenses with an amount, description, category, and optional note.
- Supported categories: Food, Petrol, Salary, Bills, Shopping, Travel, and Other.
- View expenses in newest-first order, delete your own expenses, and browse them with page sizes of 5, 10, 20, 30, or 40. The selected page size is remembered in the browser.
- The backend updates each user's running expense total when an expense is added or deleted.
- Ask Gemini for a category suggestion based on the description. The suggestion is optional and can be changed before saving.

### Premium features

- Start a one-time INR 1,999 Premium checkout through Cashfree.
- Check the payment status after returning from checkout. Premium is activated only after the backend confirms a paid order with the expected amount and currency.
- View the expense leaderboard, ordered by each user's total expenses. The leaderboard is available to authenticated Premium users.
- View a financial report for all time, today, this week, or this month. It displays income, expenses, and net savings and can be downloaded as a PDF.

> Income entry and tracking are not currently implemented. The report currently uses the user's expense records; income totals remain zero until income tracking is connected.

## How it works

1. Express serves the browser pages and static files from `public/`.
2. The browser calls the Express API using Axios. Authenticated requests send the user's JWT in the `Authorization` header.
3. Authentication middleware verifies the token before allowing access to protected expense, payment, and Premium routes.
4. Sequelize reads and writes user, expense, payment-order, and password-reset data in MySQL. At startup, the server authenticates the database connection and calls `sequelize.sync()` to ensure tables are present.
5. External services are used for optional features: Gemini suggests expense categories, Brevo sends reset emails, and Cashfree handles Premium checkout and order-status checks.

## Technology

- **Backend:** Node.js, Express
- **Database:** MySQL with Sequelize
- **Authentication:** JSON Web Tokens and bcrypt
- **Integrations:** Cashfree, Gemini, Brevo
- **Frontend:** HTML, CSS, browser JavaScript, and Axios
- **PDF reports:** jsPDF and jsPDF-AutoTable, loaded by the report page

## Requirements

- Node.js and npm
- MySQL database
- API credentials for the integrations you want to enable

## Local setup

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/vardaan87/Expense-Tracker.git
   cd Expense-Tracker
   npm ci
   ```

2. Create a `.env` file in the project root. Do not commit this file.

   ```dotenv
   DB_NAME=your_database_name
   DB_USER=your_database_user
   DB_PASS=your_database_password
   DB_HOST=localhost
   DIALECT=mysql
   JWT_SECRET_KEY=replace_with_a_long_random_secret

   BREVO_API_KEY=your_brevo_api_key
   BREVO_SENDER_EMAIL=verified-sender@example.com
   BREVO_SENDER_NAME=Expense Tracker

   GEMINI_API_KEY=your_gemini_api_key
   GEMINI_MODEL=gemini-3.6-flash
   ```

   `DB_HOST` is the MySQL server host and defaults to `localhost` for a local MySQL installation. `GEMINI_MODEL` is optional; the application defaults to `gemini-3.6-flash`. Brevo settings are needed for password-reset email. Gemini settings are needed for category suggestions.

3. Start the server:

   ```bash
   node server.js
   ```

   The app listens on port `3000`. Open `http://localhost:3000` in a browser. The `npm run dev` command is also defined, but requires `nodemon` to be installed.

## API

All paths below are relative to the app origin. Protected endpoints require a valid JWT in the `Authorization` header.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/user/signup` | Public | Create an account and return a JWT |
| `POST` | `/user/login` | Public | Authenticate and return a JWT |
| `POST` | `/user/forgotpassword` | Public | Send a password-reset email when configured |
| `GET` | `/password/resetpassword/:requestId` | Public | Validate a reset request and show the reset form |
| `POST` | `/password/resetpassword` | Public | Set a new password using an active reset request |
| `POST` | `/expense/add` | JWT | Add an expense |
| `POST` | `/expense/suggest-category` | JWT | Suggest an expense category with Gemini |
| `GET` | `/expense` | JWT | List the authenticated user's expenses |
| `GET` | `/expense?page=1&pageSize=10` | JWT | Get a page of expenses; supported page sizes are 5, 10, 20, 30, and 40 |
| `DELETE` | `/expense/delete/:id` | JWT | Delete one of the authenticated user's expenses |
| `POST` | `/payment/create-order` | JWT | Create a Premium payment order |
| `GET` | `/payment/payment-status/:orderId` | Public | Fetch order status and activate Premium after a verified payment |
| `GET` | `/payment/premium-status` | JWT | Get the authenticated user's Premium status |
| `GET` | `/premium/leaderboard` | JWT + Premium | Get the expense leaderboard |

## Deployment and configuration notes

- The payment integration currently uses Cashfree's **sandbox** environment and test credentials in `services/cashFreeServices.js`. Configure production credentials securely and switch to the appropriate Cashfree environment before accepting live payments.
- The Cashfree return URL and password-reset email base URL are currently set in `services/cashFreeServices.js` and `controller/userController.js`. Update both to the public origin used by your deployment. Cashfree must be able to reach the return URL.
- Keep `.env`, API keys, JWT secrets, and production credentials out of source control. `.env` is ignored by Git.
- The database connection is configured through `DB_NAME`, `DB_USER`, `DB_PASS`, `DB_HOST`, and `DIALECT`. `DB_HOST` defaults to `localhost`.
- The project includes a Sequelize migration for adding the optional expense note column. Migration commands are `npm run db:migrate` and `npm run db:migrate:undo`.

## Jenkins deployment

The repository includes a `Jenkinsfile` with stages to check out the `main` branch, validate `server.js` syntax, and deploy to EC2 over SSH. The deployment stage runs `git pull`, installs production dependencies, and restarts the app with PM2.

Before using it, configure the Jenkins credential with ID `ec2-deploy-key`, ensure Jenkins can SSH to the EC2 host, and update the `APP_SERVER` and `APP_DIR` values in `Jenkinsfile` for your environment. The EC2 app directory must already be a Git checkout and have the named PM2 process running.

## Current project limitations

- `npm test` is a placeholder that exits with an error; automated tests have not been configured.
- The app has no production build step; the frontend is served as static files.
- Income tracking is not implemented, so the report's income and savings figures are not yet based on recorded income.
