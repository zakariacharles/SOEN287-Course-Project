# RSVPete

RSVPete is a Flask-backed student event organizer prototype. The existing dashboard layout and styling are served from Flask templates and static files. Organizer accounts use SQLite locally or PostgreSQL when `DATABASE_URL` is configured, with Werkzeug password hashing. Event and RSVP prototype data is still stored in that organizer's browser.

## Run locally

From the project directory:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
$env:FLASK_SECRET_KEY = (python -c "import secrets; print(secrets.token_hex(32))")
python rsvp.py
```

Open `http://127.0.0.1:5000`, create an account, and sign in with either the username or email plus password. SQLite creates `instance/rsvpete.sqlite3` on first run. Set `RSVPETE_DATABASE` to use another SQLite file. When `DATABASE_URL` is set to a PostgreSQL URL, the app uses PostgreSQL instead.

## Authentication

- Signup validates unique usernames and email addresses, and stores password hashes rather than plaintext passwords.
- Login accepts either username or email. Organizer pages require a valid Flask session.
- Forms use session-bound CSRF tokens. Session cookies are HTTP-only and SameSite=Lax.
- For deployment, provide a stable, secret `FLASK_SECRET_KEY`, set `FLASK_COOKIE_SECURE=1` behind HTTPS, and use a production WSGI server. The development server is for local work only.

## Render demo deployment

The root `render.yaml` defines a free Render web service and PostgreSQL database. To deploy:

1. Push this project to a GitHub repository.
2. In Render, create a **Blueprint** and connect that repository.
3. Review the services from `render.yaml` and apply the Blueprint. Render generates `FLASK_SECRET_KEY` and injects the PostgreSQL connection URL.
4. Open the deployed service URL and create a new account. The local SQLite database and its accounts are not copied to Render.

This free configuration is for a demo, not production: Render spins down an idle free web service, its filesystem is temporary, and its free PostgreSQL database expires after 30 days. Upgrade the web service and database before relying on the deployment or storing important accounts.

This deployment only makes organizer accounts persistent on the server. Events and RSVP replies remain in browser storage, so copied invite links still do not support cross-device RSVPs, and the app does not send invitations by email.

## Events and public notes

The dashboard, guest list, event creation, RSVP previews, and filters retain the original front-end behavior. First-time accounts see one labeled, deletable sample event and a three-step comic-style guide: create an event, create its invite, then copy the link. Copying displays an on-screen toast. Events are isolated by account in browser local storage, not stored in SQLite or shared between devices yet. Event creation's **Public note for invite guests** field is shown on that event's invite page. Delete an event from its card or detail page; deletion also removes that event's local RSVP replies after confirmation.

The copied link is not yet a working cross-device invitation: event records and RSVP replies are local to the organizer's browser, and the app does not send email or text messages. A later backend step would move events and guest replies into user-owned database tables and expose public invite/RSVP routes; a mail provider would be needed for automatic email delivery.
