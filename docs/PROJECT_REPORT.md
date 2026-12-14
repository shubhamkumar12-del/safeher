# SafeHer — Final-year project report
## Abstract
SafeHer is a web-based personal safety prototype that allows authenticated users to manage trusted contacts, save emergency coordinates, and report incidents. Administrators review incident status. The system demonstrates location-aware web development and role-based access without claiming emergency dispatch.
## Problem statement and objectives
Emergency information can be difficult to organize under stress. The project provides a centralized dashboard, consent-based location capture, private contact management, incident tracking and administrative review. It is not a replacement for emergency services.
## Methodology and architecture
React/Vite renders the interface; Tailwind and CSS provide responsive styling. Express exposes REST endpoints. JWT identifies users, bcrypt hashes passwords, and authorization middleware checks ownership and role. Mongoose persists data to Atlas; a local JSON adapter supports classroom demonstration. Leaflet displays coordinates using OpenStreetMap tiles.

Browser → HTTPS/REST API → authentication and validation → storage adapter → MongoDB Atlas or local JSON.
## ER model
User (id, name, email, password hash, role, mustChange, timestamps) has one-to-many relationships with Contact (owner, name, phone, relationship), SOSAlert (owner, latitude, longitude, status), and Incident (owner, category, description, optional coordinates, status). All records include timestamps. Admin is a role of User, not a separate entity.
## Modules
Authentication, dashboard, contacts CRUD, SOS lifecycle (active → cancelled/resolved), incident lifecycle (submitted/reviewing/closed), admin review and safety tips.
## Security and ethics
Password hashing, expiring signed tokens, request validation, ownership checks, role checks, rate limits and environment secrets reduce common risks. Location requires consent. No third-party emergency notification occurs. Use synthetic reports for evaluation.
## Testing and results
Integration test source covers registration, duplicate registration, login, unauthorized access, contact CRUD and ownership, invalid coordinates, SOS resolution, incident submission and admin password change/status update. Execution was blocked in the creation environment by unavailable npm dependencies. Record actual local test results and screenshots before submission; do not claim unverified results.
## Conclusion and future scope
The prototype demonstrates a coherent full-stack safety workflow. Future work includes verified emergency integrations, consent-based sharing, stronger session revocation, privacy controls, accessibility testing and independent security assessment.
