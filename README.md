# forgejo-ticketmanagement

Better ticket management UI for [Forgejo](https://forgejo.org/) repositories, e.g. on [Codeberg](https://codeberg.org).

## What does it do?

The application mirrors milestones and issues of one or more Forgejo repositories and shows them in a way Forgejo
itself does not:

* **Roadmap** of the open milestones by due date, with progress rings and overdue markers
* **Hierarchy**: issues grouped by milestone; a checklist entry referencing another issue (`- [ ] #12`) makes it a
  sub-task, so epics show their sub-tasks as a tree with progress bars
* **Board** with columns by progress, milestone or person. Progress columns come from scoped labels like
  `Status/2 In Arbeit`, otherwise from the issue state and labels like "In Arbeit" or "Review"
* Search (title or `#number`), filters for state, label, assignee and closed milestones
* Issue details with rendered description, checklist progress, due dates and links back to Forgejo
* An invented **example project** to try everything without a Forgejo instance

Issues are loaded by the server through the Forgejo REST API, so private repositories work with an access token
(stored server-side, never sent back to the browser) and there are no CORS restrictions. The board is read only;
changes are made in Forgejo.

# Installation

The application is packaged as a Docker image and deployed with Helm. See the
[chart documentation](deployment/helm/forgejo-ticketmanagement/Readme.md) and
[values-local-tpl.yaml](deployment/helm/forgejo-ticketmanagement/values-local-tpl.yaml) for an example.

# Development & Architecture

The structure follows [observatory-config](https://github.com/starwit/observatory-config):

| Module        | Content                                                                              |
|---------------|--------------------------------------------------------------------------------------|
| `persistence` | JPA entities, repositories, Flyway migrations (PostgreSQL)                            |
| `service`     | Forgejo API client, synchronisation, ticket hierarchy, example data                   |
| `rest`        | REST controllers (`/api/repositories`), exception handling                            |
| `application` | Spring Boot main class, security (optional Keycloak via profile `auth`/`auth-dev`)     |
| `webclient`   | React frontend (Vite, MUI, i18next), bundled into the application jar with `-P frontend` |

Developer instructions can be found in [dev docs](docs/Readme-dev.md).

# License

Code in this repository is published under AGPLv3, see [License](License).
