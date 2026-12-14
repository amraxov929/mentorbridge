# MentorBridge

A university mentoring and appointment system built as a **database course project**. Students find a faculty mentor, send mentor requests and book office-hour appointments; faculty members accept or reject them; an administrator monitors all users, matches and appointments.

It is a single-page web app in plain HTML, CSS and JavaScript (no framework, no backend). Data is stored in the browser's `localStorage`, structured after the project's relational database design.

## Features

**Student**
- Search mentors by name, expertise, faculty, department, title and floor
- Send a mentor request
- Book an appointment with the accepted mentor on a calendar (hourly slots, booked slots are blocked)
- Track requests and upcoming appointments

**Faculty member**
- Accept or reject mentor requests
- Confirm or reject appointment requests per day on a calendar
- See the list of mentored students

**Administrator**
- Overview statistics (students, faculty, matches, appointments)
- Searchable, paginated tables of students, faculty members, matches and appointments

On first launch the app seeds demo data: about 5,000 users, 2,000 mentor requests and 2,400 appointments.

## Running

Serve the folder with any static file server, for example:

```bash
python -m http.server 5500
```

Then open <http://localhost:5500>. In VS Code the *Live Server* extension works too (settings are in `.vscode/`). Opening `index.html` directly from disk may not work in every browser, because some block `localStorage` on `file://`.

### Demo accounts

| Role | E-mail | Password |
|---|---|---|
| Admin | `admin` | `admin` |
| Faculty member | `ayse.kaya@uni.edu.tr` | `kaya123` |
| Student | `ali.yilmaz@std.uni.edu.tr` | `ali123` |

## Data model

The data is kept in three `localStorage` collections (`mb_users`, `mb_mr`, `mb_ap`) that map to the tables of the database design:

| Entity | Description |
|---|---|
| User | Shared fields: name, e-mail, password, role, faculty, department |
| Student / Faculty member / Administrator | Role-specific fields (grade; title, expertise, floor, room) |
| MentorRequest | Student → faculty member, status `pending` / `accepted` / `rejected` |
| Appointment | Student, faculty member, date, time slot, status `pending` / `confirmed` / `rejected` |
| Faculty, Department, TimeSlot | Lookup data |

- Database diagram: [docs/database_diagram.png](docs/database_diagram.png)
- Class diagram: [docs/class_diagram.png](docs/class_diagram.png) ([Mermaid source](docs/class_diagram.md))

## Security note

This is a classroom demo, not a production system:
- Passwords are stored in plain text and checked in the browser.
- All data lives in the user's own browser; there is no server-side database.

User-supplied text (names, expertise, e-mail, etc.) is HTML-escaped before it is rendered, so it cannot inject scripts into other users' views.

## Note

The user interface is in Turkish.
