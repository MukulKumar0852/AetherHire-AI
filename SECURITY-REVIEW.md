# AetherHire AI Security and Deployment Review

## Scope and limitations

This is a read-only static review of the current source and configuration. The application, frontend production build, tests, and clean dependency installation were not run. The contents of `.env`, databases, and uploaded files were not inspected. Findings about those files describe publication/configuration risk, not confirmed secret disclosure.

## Findings

| # | Priority | File and lines | Finding | Recommended fix | Blocks deployment |
|---|---|---|---|---|---|
| 1 | High | `backend/app/routes/resume.py:16-24` | The unauthenticated upload route uses the client-supplied filename in a filesystem path and opens it for writing. A crafted path may escape the upload directory and overwrite files writable by the backend process. | Require authentication, generate server-side filenames, validate allowed file types, and resolve/enforce that writes remain inside a dedicated upload directory. | Yes |
| 2 | High | `backend/app/services/memory.py:1-12`; `backend/app/routes/chat.py:18-42` | Chat history is held in a process-wide list and returned by the endpoint, with no user/session separation or authentication. This can expose messages between users. | Require authentication and persist or partition history by user/session; return only the requester’s history. | Yes |
| 3 | High | `backend/app/auth/auth_handler.py:4-20`; `backend/app/auth/auth_bearer.py:25-63` | JWT signing uses a fixed key embedded in source. Anyone who obtains it can forge tokens, potentially including tokens for admin accounts. | Move signing material to a high-entropy managed secret, rotate it before release, and invalidate tokens signed by the old key. | Yes |
| 4 | Medium | `backend/app/routes/interview.py:11-13`; `backend/app/routes/roadmap.py:11-13`; `frontend/src/pages/Dashboard.jsx:263-278,1419-1595` | Login enforcement in the dashboard is client-side. Interview and roadmap endpoints lack backend auth dependencies; AI endpoints can be called directly. | Enforce authorization in backend route dependencies for account-only features; do not rely on frontend routing as an access control. | Yes |
| 5 | Medium | `backend/app/services/ai_analyzer.py:51-54` | The raw AI response derived from resume data is printed to stdout and may be retained by production log systems. | Remove raw-response logging or replace it with minimal, redacted diagnostic logging. | Yes, until production logging is reviewed |
| 6 | High | `backend/requirements.txt:1-25`; `backend/app/utils/resume_parser.py` (imports) | The dependency manifest appears to omit packages imported by the application and lists `pypdf`/`openai` while the code uses `PyPDF2`/`groq`. A clean install may fail during startup. | Reconcile the manifest with actual imports and verify installation and startup in a clean environment. | Yes |
| 7 | High | `frontend/src/pages/Login.jsx:19-20`; `frontend/src/pages/Dashboard.jsx:1419-1595`; `frontend/src/pages/PublicPages.jsx:470-471`; `backend/app/main.py:27-35` | Frontend API calls point to localhost and backend CORS permits only local origins. Deployed browser calls will target the visitor’s machine or be blocked by CORS. | Configure a production API base URL, explicit production CORS origins, and HTTPS. | Yes |
| 8 | High | `backend/app/database/db.py:5-9`; `backend/app/main.py:18-19` | SQLite uses a relative path, tables are created on import, and no deployment persistence or migration strategy is evident. Ephemeral storage can lose data; multi-instance deployments need shared durable storage. | Define an explicit durable database location and backups; add a migration/deployment procedure and verify the host’s persistence model. | Yes unless durable storage and migrations are provided |
| 9 | High | `backend/.env`; `backend/` | Backend files are untracked and no backend `.gitignore` was evident during review. Adding the directory wholesale could publish local environment settings, database files, or uploads. | Exclude secrets, databases, uploads, virtual environments, and generated dependencies from source/release artifacts; review staged files and repository history before publishing. | Yes before publication |

## Groq credential handling

The Groq key appears to be read server-side from environment configuration rather than embedded in frontend source. Store it only in deployment-managed secrets. The local `.env` was not opened, so its contents and any prior exposure were not verified.

## Deployment readiness

**Not ready for public deployment.** Findings 1-4 create significant access-control, file-write, or privacy risks. Findings 6-9 can prevent startup, break deployed API integration, or cause data loss/exposure. No runtime behavior or build readiness was established by this static review.

## Five most important fixes

1. Secure resume uploads and enforce backend authentication.
2. Isolate chat history by authenticated user/session.
3. Replace and rotate the embedded JWT signing key.
4. Correct the dependency manifest and prove clean installation/startup.
5. Configure production API routing/CORS and durable database storage; exclude local secrets and data from release artifacts.

## Recommended preparation order

1. Fix upload handling, backend authorization, and chat isolation; test access with separate accounts.
2. Remove sensitive response logging and prevent local secrets/data from entering source or deployment artifacts.
3. Reconcile dependencies and verify a clean backend install and startup with deployment secrets configured.
4. Configure HTTPS, production API URL and CORS, durable database storage, backups, and migrations.
5. Run backend authorization/integration checks and a frontend production build, then validate the full flow in staging.
