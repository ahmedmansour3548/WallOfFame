# Wall of Fame

An AR mural for showcasing VARLab members. 

## Contributing

The admin page uses username/password login and session cookies for authentication. Create a `.env` file in the root directory of the project. Set the session secret and assign login credentials as `ADMIN_USER` and `ADMIN_PASSWORD`. For example:

```
SESSION_SECRET=myvarlabsecret
ADMIN_USER=admin
ADMIN_PASSWORD=admin
```

Run the dev server with nodemon:

```bash
npm run serve
```
