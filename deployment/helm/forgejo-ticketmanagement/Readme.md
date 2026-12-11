# Helm chart forgejo-ticketmanagement

The chart is filtered by Maven (`mvn validate -pl application`) and written to `application/target/helm`,
which replaces `${project.version}` with the current version.

```bash
mvn validate -pl application
cd application/target/helm
helm template forgejo-ticketmanagement --set database.host=postgres
helm install ticketmanagement forgejo-ticketmanagement -f values-local.yaml
```

| Value                          | Description                                                                  |
|--------------------------------|------------------------------------------------------------------------------|
| `app.contextPath`              | Context path of the application, e.g. `/forgejo-ticketmanagement`            |
| `forgejo.allowedInstances`     | Comma separated list of allowed Forgejo instances; empty allows every one    |
| `auth.enabled`                 | Enables login via Keycloak (Spring profile `auth`)                            |
| `auth.keycloakRealmUrlInternal`| Realm URL reachable from inside the cluster                                  |
| `auth.keycloakRealmUrlExternal`| Realm URL reachable from the browser                                         |
| `auth.rolemapping.*`           | Keycloak realm role names mapped to the internal roles admin, user, reader   |
| `database.*`                   | Connection to an existing PostgreSQL database (`database.host` is required)  |

See [values-local-tpl.yaml](values-local-tpl.yaml) for an example.
