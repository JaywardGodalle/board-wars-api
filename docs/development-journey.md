# Board Wars development journey

Student: Jayward Godalle
Section: BSCS 3-2

## M1 · Accounts, passwords and tokens

- Goal: replace the Week 11 development identity header with authenticated accounts and role checks.
- Changes: add a reversible password-hash migration and local demo seeder, registration and login, bearer-token identity, administrator role management, and Postman coverage.
- Design decision: legacy seed school IDs remain unchanged. The database rejects duplicates across dashed and undashed formats.
- Evidence: add the M1 PR link and verified run after pushing.
- Student notes: add actual work dates, time, individual contributions, reflections, and AI-use disclosure.

## M2 · Question bank

- Goal: give Board Wars hosts a reusable question bank with subject and grade metadata, ordered choices, and cover images.
- Changes: add paginated and searchable listings, owner-only nested content reads and writes, transactional choice updates, and PNG/JPEG uploads.
- Design decision: use the Board Wars zero-based correct choice index at the API boundary and persist correctness on the choice rows. Freeze sets when the first session references them.
- Evidence: local Postman run passed 151 assertions across 89 requests on disposable PostgreSQL. Add the M2 pull request link and Actions result after pushing.
- Student notes: add actual work dates, time, individual contributions, reflections, and AI-use disclosure.
