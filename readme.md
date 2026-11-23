# Restaurant Website

A restaurant website where customers can see the menu and book a table without making an account. The owner logs in to confirm or cancel bookings.

## What it does

- Menu, about, and contact pages
- Table booking with name, phone, date, time, and number of people (no login needed)
- The owner gets an email for every booking
- The owner logs in to see all bookings and confirm or cancel them

## Built with

Node.js, Express, EJS, PostgreSQL (Neon), and plain CSS.

## Run it on your computer

**1. Install**

```bash
npm install
```

**2. Add a `.env` file** in the main folder:

```
PORT=3000
secret_key=any-long-random-text

PGHOST=
PGDATABASE=
PGUSER=
PGPASSWORD=

hostmail=smtp.gmail.com
port=587
userGmail=your-email@gmail.com
userPass=your-gmail-app-password
```

`port` is the email port, not the website port. `userPass` is a Gmail App Password (made at https://myaccount.google.com/apppasswords), not your normal password.

**3. Create the tables**

Run the commands in `schema.sql` in your database.

**4. Create the admin account**

Make a hash of your password:

```bash
node -e "require('bcrypt').hash('YourPassword1!', 10).then(console.log)"
```

Then add the admin to the database:

```sql
INSERT INTO users (username, password_hash, role)
VALUES ('admin', 'PASTE_THE_HASH_HERE', 'admin');
```

**5. Start it**

```bash
npm run dev
```

Open http://localhost:3000

## Folders

- `app.js` - starts the server
- `routes/` - the public pages
- `authentication/` - login and logout
- `reservation/` - booking and admin reservation code
- `views/` - the page templates (EJS)
- `public/` - CSS and images

## Good to know

- Don't upload your `.env` file to GitHub.
- Only the owner needs to log in. Customers never need an account.