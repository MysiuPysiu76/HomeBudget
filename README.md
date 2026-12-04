# HomeBudget
 HomeBudget is managing app for your home budget, track income and expenses.

 It currently supports Polish and English as native, and you have a lot of available currencies like: PLN, USD, EUR, RUB, CHF, CNY and more.

 You can manage your data by export and permanently deleting all your data.

 This project uses technologies like React and Vite to frontend,Express and MySQL to backend and storing your data; 

- Backend is running at: 3000
- Frontend is running at: 5173

## Example user login data
- Username: test
- Password: zaq1@WSX

## Requirements
- Node.js and npm
- MySQL server

## Note that correct completion your backend/.env is important to get full app experience.
##### DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, SESSION_SECRET variables are important to proper work

## Database setup and Edit yourn .env file in backend dir to connect with your database server
```bash
sudo mysql < db.sql
```

### To generate a new session secret:
```bash
openssl rand -hex 32
```

## Start frontend and backend together on Linux
### Install packages:
```bash
./install.sh
```

### Run:
```bash
./start.sh
```

## Start frontend and backend together on Windows
### Install packages:
```bat
install.bat
```

### Run:
```bat
start.bat
```

The frontend and backend start in separate Command Prompt windows. Close those windows to stop the servers.
