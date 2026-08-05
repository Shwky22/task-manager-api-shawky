# Task Manager API

A RESTful API built with Node.js, Express, and SQLite persistent storage.

## Data Model

- `id`: Unique identifier (Auto-generated)
- `title`: Task title (Mandatory)
- `description`: Task details (Optional)
- `status`: Task state (default: `pending`)
- `created_at`: Creation timestamp

## Endpoints

- `POST /tasks` - Create a new task
- `GET /tasks` - Retrieve all tasks
- `GET /tasks/:id` - Retrieve a task by ID
- `PUT /tasks/:id` - Update a task by ID
- `DELETE /tasks/:id` - Delete a task by ID

## Setup Instructions

1. Clone this repository
2. Run `npm install`
3. Run `npm start`
