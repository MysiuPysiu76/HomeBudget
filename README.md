# HomeBudget
 HomeBudget is simple managinga app for your home budget, track income and expenses.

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
