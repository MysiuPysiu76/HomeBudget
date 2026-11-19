# HomeBudget
 HomeBudget is simple managinga app for your home budget, track income and expenses.

- Backend is running at: 3000
- Frontend is running at: 5173

## Example user login data
- Username: test
- Password: zaq1@WSX

## Requirements
- Node.js and npm
- MySQL server

## Database setup
```bash
sudo mysql < db.sql
```

### To generate a new session secret:
```bash
openssl rand -hex 32
```

## Start frontend and backend together
### Install packages:
```bash
./install.sh
```

### Run:
```bash
./start.sh
```
