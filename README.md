# React + Webpack Todo (GraphQL, JWT Auth)

A from-scratch Todo application built with React and Webpack (no CRA/Next.js) and a Django + Strawberry GraphQL backend. Includes production-grade authentication flows (JWT), password reset/confirm, change password, and Apollo Client caching.

## Overview
This repository demonstrates how to build a modern React application without scaffolding tools, while connecting it to a GraphQL backend securely.

Instead of relying on pre-configured frameworks, we manually configured:
- Webpack 5 build pipeline
- Babel transpilation
- Tailwind CSS integration
- Apollo Client for GraphQL data-fetching and caching

On the backend, we built a GraphQL API with Django + Strawberry, including JWT-based authentication and secure CORS/CSRF handling suitable for SPA frontends.

## Key Features
- Todo CRUD (create, list, toggle, delete) via GraphQL
- Authentication (JWT)
  - Register
  - Login
  - Logout
  - Me query (profile header: username/email)
- Password flows
  - Request password reset (email with UID + token)
  - Confirm password reset (set new password)
  - Change password (requires old password, returns a fresh token)
- Secure integration
  - CORS allowed origins configured
  - CSRF strategy aligned with JWT for `/graphql/`
- Apollo Client caching and request lifecycle handling

## Tech Stack
Frontend
- React
- Webpack 5
- Babel
- Tailwind CSS
- Apollo Client (GraphQL)

Backend
- Django
- Strawberry GraphQL
- JWT authentication

## Project Structure (high level)
- `frontend/` React + Webpack app
- `backend/` Django + Strawberry GraphQL API

## Getting Started

### Prerequisites
- Node.js (LTS recommended)
- Python 3.10+ (recommended)
- pip / virtualenv

### Frontend
```bash
cd frontend
npm install
npm start
```


## Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```


#### Environment Notes
- JWT token is stored in localStorage on the frontend.
- GraphQL endpoint is served at /graphql/.
- CORS/CSRF settings are configured to support a separate frontend dev server origin.


#### Why this repo exists
###### This project is the final exercise of an advanced React/Next.js track, intentionally avoiding CRA and Next.js to strengthen fundamentals:

- manual bundling
- app architecture
- GraphQL client/server integration
- real-world auth flows

