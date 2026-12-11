# Keycloak for local development

`deployment/auth-docker-compose.yml` starts Keycloak on <http://localhost:8090/auth> and imports the realm
`forgejo-ticketmanagement` from `imports/realm.json`. The Keycloak admin console login is `admin`/`admin`.

Start the application with `SPRING_PROFILES_ACTIVE=auth-dev` to use it.

## Test users

Realm role names are mapped to the internal roles by `security.rolemapping.*` (see `RoleMapper`).

| Username | Password | Realm role                | Internal role | Permissions                                  |
|----------|----------|---------------------------|---------------|----------------------------------------------|
| admin    | admin    | `ticketmanagement_admin`  | admin         | everything                                   |
| user     | user     | `ticketmanagement_user`   | user          | add, sync and delete repositories            |
| reader   | reader   | `ticketmanagement_reader` | reader        | read only                                    |
