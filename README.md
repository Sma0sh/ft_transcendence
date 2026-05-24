_This project has been created as part of the 42 curriculum by diteixei, mfortuna, mloureir, tchow-so._

# Title

## Description
(include clear nome for the project + key features)

## Instructions
(prerequisites + step-by-step how to run)

___

## Team Information
(team members and roles)

## Project Management
Branching strategy
GitHub Flow / trunk-based development hybrid

Adoption of conventional commits
- feat:
- fix:
- chore:
- docs:

Project management: GitHub Projects + weekly call + daily updates

Pull request template
Code reviews

## System architecture and modules
(high-level architecture diagram + module mapping)
Architecture: monolithic application

## Technical Stack
(list and justify?)
• Minor: Use a frontend framework (React).
• Minor: Use a backend framework (Django).
• Major: Implement real-time features using WebSockets or similar technology.
    ◦ Real-time updates across clients.
    ◦ Handle connection/disconnection gracefully.
    ◦ Efficient message broadcasting.
• Major: Allow users to interact with other users. The minimum requirements are:
    ◦ A basic chat system (send/receive messages between users).
    ◦ A profile system (view user information).
    ◦ A friends system (add/remove friends, see friends list).
• Major: A public API to interact with the database with a secured API key, rate limiting, documentation, and at least 5 endpoints:
    ◦ GET /api/{something}
    ◦ POST /api/{something}
    ◦ PUT /api/{something}
    ◦ DELETE /api/{something}
• Minor: File upload and management system.
    ◦ Support multiple file types (images, documents, etc.).
    ◦ Client-side and server-side validation (type, size, format).
    ◦ Secure file storage with proper access control.
    ◦ File preview functionality where applicable.
    ◦ Progress indicators for uploads.
    ◦ Ability to delete uploaded files.
Minor: Support for additional browsers.
    ◦ Full compatibility with at least 2 additional browsers (Firefox, Safari).
    ◦ Test and fix all features in each browser.
    ◦ Document any browser-specific limitations.
    ◦ Consistent UI/UX across all supported browsers.
• Major: Standard user management and authentication.
    ◦ Users can update their profile information.
    ◦ Users can upload an avatar (with a default avatar if none provided).
    ◦ Users can add other users as friends and see their online status.
    ◦ Users have a profile page displaying their information.
• Minor: Implement remote authentication with OAuth 2.0 (Google).
• Major: Advanced permissions system:
    ◦ View, edit, and delete users (CRUD).
    ◦ Roles management (admin, user, guest, moderator, etc.).
    ◦ Different views and actions based on user role.
• Major: An organization system:
    ◦ Create, edit, and delete organizations.
    ◦ Add users to organizations.
    ◦ Remove users from organizations.
    ◦ View organizations and allow users to perform specific actions within an organization (minimum: create, read, update).
• Minor: Implement a complete 2FA (Two-Factor Authentication) system for the users.

## Database schema
ER diagram

## Individual contributions
Diogo Sousa [@Sma0sh](https://github.com/Sma0sh), _diteixei_

Maria Fortunato [@mfortuna23](https://github.com/mfortuna23), _mfortuna_

Miguel Mota [@mota494](https://github.com/mota494), _mloureir_

Teresa Chow [@teresa-chow](https://github.com/teresa-chow), _tchow-so_

___
## Resources
https://vite.dev

https://react.dev

### AI Usage

___
### License
