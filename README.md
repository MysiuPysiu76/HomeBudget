# HomeBudget
 HomeBudget is managing app for your home budget, track income and expenses.

- Backend is running at: 3000
- Frontend is running at: 5173

## Example user login data
- Username: test
- Password: zaq1@WSX

## Requirements
- Node.js and npm
- MySQL server

## Database setup and Edit yourn .env file in backend dir to connect with your database server
```bash
sudo mysql < db.sql
```

### To generate a new session secret:
```bash
openssl rand -hex 32
```

## Start frontend and backend together in Linux
### Install packages:
```bash
./install.sh
```

### Run:
```bash
./start.sh
```

## Start frontend and backend together in Windows
### Install packages:
```bat
install.bat
```

### Run:
```bat
start.bat
```

The frontend and backend start in separate Command Prompt windows. Close those windows to stop the servers.
