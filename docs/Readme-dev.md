# Development Documentation

## Prerequisites

* Java JDK 25 or later
* Maven 3
* NodeJs (24) and NPM (11)
* Docker (PostgreSQL for development and Testcontainers for the tests)
* using Keycloak is optional

## Setup / Running

Each step is executed from the project home directory.

1) Install the frontend dependencies

    ```bash
    cd webclient/app
    npm install
    ```

2) Build the project including the frontend (runs all tests, needs Docker for Testcontainers)

    ```bash
    mvn clean install -P frontend
    ```

3) Start the local environment

    A. Without authentication

    ```bash
    cd deployment
    docker compose -f noauth-docker-compose.yml up
    ```

    B. With authentication (through Keycloak on port 8090, test users see [keycloak/readme.md](../deployment/keycloak/readme.md))

    ```bash
    cd deployment
    docker compose -f auth-docker-compose.yml up
    ```

4) Start application

    A. Without authentication: `java -jar application/target/application-0.0.1-SNAPSHOT.jar`\
    B. With authentication: `SPRING_PROFILES_ACTIVE=auth-dev java -jar application/target/application-0.0.1-SNAPSHOT.jar`

    (you can also run the main class `de.starwit.application.Application` from your IDE)

**The application can be reached under <http://localhost:8086/forgejo-ticketmanagement/>**

Ports are chosen so the app can run next to observatory-config: application 8086, PostgreSQL 5436, Keycloak 8090.

### Frontend Debugging

```shell
cd webclient/app
npm run dev
```

The Vite dev server starts under `http://localhost:5173/forgejo-ticketmanagement/` and proxies `/api` requests to the
application on port 8086 (start it without authentication).

Unit tests of the frontend logic (filters, board columns, roadmap) run with Node's built-in test runner:

```shell
cd webclient/app
npm test
```

## How tickets are loaded

`SyncService` loads all milestones and issues page by page from
`<instance>/api/v1/repos/<owner>/<name>/{milestones,issues}` (pull requests are skipped) and `TicketImportService`
replaces the stored data of the repository in one transaction. The hierarchy is computed on read by
`IssueHierarchy`: a checklist entry starting with `#<number>` makes that issue a sub-task; the issue with the lowest
number referencing it becomes the parent, cycles are broken.

Configuration (`application.properties`):

| Property                    | Meaning                                                                      |
|-----------------------------|------------------------------------------------------------------------------|
| `forgejo.allowed-instances` | Comma separated list of allowed Forgejo instances; empty allows every one   |
| `forgejo.page-limit`        | Items per page requested from Forgejo (Forgejo caps it, usually at 50)       |
| `forgejo.max-pages`         | Safety limit of pages per list                                               |

## API

All backend functions are available via Swagger UI: <http://localhost:8086/forgejo-ticketmanagement/swagger-ui/index.html>

```bash
B=http://localhost:8086/forgejo-ticketmanagement/api/repositories
curl -X POST $B -H 'Content-Type: application/json' \
  -d '{"instanceUrl":"https://codeberg.org","owner":"Codeberg","name":"pages-server"}'
curl -X POST $B/1/sync -H 'Content-Type: application/json' -d '{}'
curl $B/1/overview
```

## Roles (profile `auth`)

| Role   | Permissions                                   |
|--------|-----------------------------------------------|
| admin  | everything                                    |
| user   | add, edit, sync and delete repositories       |
| reader | read only (all GET requests)                  |
