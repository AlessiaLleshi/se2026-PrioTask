# PrioTask – To-Do Application with Priorities

PrioTask is a task management web application designed to help users organize, assign, track, and manage tasks based on priority and status. The system includes role-based access, project management, task tracking, comments, file attachments, notifications, and a modern interactive interface.

## Project Purpose

The purpose of this project is to create a simple but functional task management system similar to a lightweight Jira/Trello-style application. It allows managers to create projects, assign tasks to employees, track progress, and manage task-related communication.


## Technologies Used

* HTML
* CSS
* JavaScript
* PHP
* MySQL
* XAMPP
* PHPMailer

## User Roles

### Manager

The manager can:

* Create and manage projects
* Create tasks
* Assign tasks to employees
* Set task priorities and due dates
* Track task progress
* View project-related tasks

### Employee

The employee can:

* View assigned tasks
* Update task progress
* Add comments
* View task details and attachments

## Task Workflow

Tasks are organized into the following columns:

* Todo
* In Progress
* Review
* Done

This structure helps track the progress of each task from creation to completion.

## Database Overview

The system uses a MySQL database to store application data. The main database components include:

* Users
* Projects
* Tasks
* Comments
* Attachments
* Notifications
* Activity logs
* User sessions or tokens

## Installation Steps

1. Clone the repository:

```bash
git clone repository-url
```

2. Move the project folder into the XAMPP `htdocs` directory.

3. Start Apache and MySQL from XAMPP.

4. Import the database file into phpMyAdmin.

5. Configure the database connection file with the correct database name, username, and password.

6. Open the project in the browser using:

```text
http://localhost/project-folder-name
```

## Author

Developed as part of a web application project for task and priority management.
