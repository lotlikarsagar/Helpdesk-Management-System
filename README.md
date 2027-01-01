# HelpDesk Ticket Management System

Full-stack role-based HelpDesk application using Angular, ASP.NET Core Web API, JWT and SQL Server.

## Roles
- Employee: self-register, create and track own tickets.
- Customer: self-register, create and track own tickets.
- Support: created by Admin; sees tickets assigned to them and can update status/priority and comment.
- Admin: sees all tickets, assigns tickets to Support members, updates status/priority and can provision users.

Public registration intentionally allows only Employee and Customer. Support/Admin accounts should be provisioned by an administrator.

### Set up the first administrator

Public registration cannot create an Admin account. To bootstrap the first one, create a regular account in the app, then use SQL Server Management Studio (or another trusted SQL client) with database-owner access to promote that exact account:

```sql
USE HelpDeskDb;
GO

SELECT Id, FullName, Email, Role
FROM dbo.Users
WHERE Email = N'admin@example.com';
GO

-- Confirm the result above is the intended account before running this update.
UPDATE dbo.Users
SET Role = 'Admin'
WHERE Email = N'admin@example.com';

IF @@ROWCOUNT <> 1
    THROW 50001, 'Expected exactly one account to be promoted.', 1;
```

Replace `admin@example.com` with the account's exact email in both places. The account keeps its existing password; sign in with that email and password on the Admin Login page. Do not make Admin registration publicly available.

## Structure
```
HelpDesk-Full/
├── backend/HelpDesk.Api
├── frontend
└── database/schema.sql
```

## Backend
Open `backend/HelpDesk.Api/HelpDesk.Api.csproj` in Visual Studio 2022. Verify `appsettings.json` uses your SQL Server. Build and run. Use Swagger to test APIs.

If using an existing `HelpDeskDb`, create/update EF migrations in Package Manager Console:
`Add-Migration InitialCreate` then `Update-Database`.

## Frontend
Open `frontend` in VS Code:
```
npm install
npm start
```
Open `http://localhost:4200/login`.

Angular currently expects the API at `https://localhost:57209/api`. If Visual Studio uses another port, change the API URL in the frontend service/components.

## Flow
Employee/Customer -> Register -> Login -> Dashboard -> Create Ticket.
Admin -> All Tickets -> Assign to Support -> Support updates status -> Resolved/Closed.
