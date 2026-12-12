# Library Back End system
This is the back end of the Library Borrowing and Resource Management System. It’s a Node.js and express REST API with MySQL db. Users can register, login, search for books and request to borrow them. Admins can manage books, approve, reject and return requests, view overdue requests and block and unblock users. The front end code is in another repo - Library-Managment-System-Frontend.

## Third-party packages used
express, mysql2, dotenv, bcrypt, cookie-parser, cors and express-rate-limit. No WebSocket package was used.

## How to run project
1. Install node.js and mysql. Create an empty db called library_db. Tables will be created when the server is started.
2. Copy the .env.example file in the server folder to .env and put your own values in (db login details, host, port).
3. Do an npm install followed by npm start. The api can be accessed via http://127.0.0.1:3000
4. To create an admin - register a user then do the following in mysql: UPDATE users SET role = 'admin' WHERE email = 'you@example.com';
5. To run the unit tests - npm test.

## Structure implemented
Routes (URL’s), Controllers (requests and responses), Services (business rules like approve a request), Models (SQL queries), Middlewares (login and admin check), Utils (validators and security loggers) and Test (unit tests).

## Security features
- server side session in a cookie - HttpOnly, SameSite strict, Secure (if COOKIE_SECURE=true – use https), 2 hours. Just a hash of the session id is kept in the db.
- Passwords are hashed with bcrypt and need to be at least 10 chars long with upper and lower case letters, a number and a special char.
- Prepared Statements and Input Validation