# SupportDesk

## MongoDB seed-data

The seed command creates Ida and Noah and at least three sample tickets. It uses
`$setOnInsert`, so running it again does not reset existing ticket status or
assignment data.

By default, the command connects to a local MongoDB server at
`mongodb://127.0.0.1:27017` and writes to the `supportdesk` database. Start
MongoDB before running the command, or set `MONGODB_URI` to your own connection
string. Do not commit connection strings that contain credentials.

In PowerShell, configure a connection string for the current terminal session
and run the seed command:

```powershell
$env:MONGODB_URI = 'mongodb://127.0.0.1:27017'
npm run seed
```

The legacy entry point `node .idea/src/db.js` uses the same implementation.
If the database cannot be reached, the command prints a readable error and
returns a failing exit code. Seed behavior is tested without requiring a live
MongoDB server by running `npm test`.
