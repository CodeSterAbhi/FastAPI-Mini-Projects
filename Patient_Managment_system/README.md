# 🏥 Patient Management System (Patient_Managment_System)

**A beginner-friendly REST API built with FastAPI to manage patient records, perform BMI calculations, and demonstrate CRUD operations with JSON-based data storage.**

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-REST%20API-009688?logo=fastapi&logoColor=white)
![Pydantic](https://img.shields.io/badge/Pydantic-Data%20Validation-E92063?logo=pydantic&logoColor=white)
![Status](https://img.shields.io/badge/Status-Learning%20Project-blue)

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Application Workflow](#application-workflow)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Endpoints](#api-endpoints)
- [Data Model](#data-model)
- [BMI Calculation](#bmi-calculation)
- [Limitations and Future Improvements](#limitations-and-future-improvements)
- [Learning Objectives](#learning-objectives)
- [License](#license)

---

## Overview

The **Patient Management System (Patient_Managment_System)** is a simple REST API developed as part of my journey to learn FastAPI and backend development.

The application allows users to create, retrieve, update, delete, and sort patient records. It uses Pydantic models for request validation and a local JSON file for data persistence.

Each patient record contains basic information such as name, city, age, gender, height, and weight. The application also calculates the patient's Body Mass Index (BMI) and provides a corresponding weight-category verdict.

This project focuses on understanding the fundamentals of building APIs with FastAPI rather than implementing a production-ready healthcare management system.

## Features

- Create new patient records with input validation.
- Retrieve all patient records or an individual patient by ID.
- Update existing patient information using partial updates.
- Delete patient records.
- Sort patients by height, weight, or BMI in ascending or descending order.
- Automatically calculate BMI from height and weight.
- Generate a BMI-based weight-category verdict.
- Handle invalid requests and missing patient records using HTTP exceptions.
- Persist patient data in a local JSON file.
- Interactive API documentation through Swagger UI.

## Technology Stack

| Component | Technology |
|---|---|
| Programming language | Python |
| Backend framework | FastAPI |
| Data validation | Pydantic |
| Data storage | JSON |
| API server | Uvicorn |
| Version control | Git, GitHub |

## System Architecture

The application follows a simple request-response architecture.

```mermaid
flowchart TD
    A[API Client] --> B[FastAPI Application]
    B --> C[Pydantic Validation]
    C --> D[API Endpoint]
    D --> E[Business Logic]
    E --> F[patients.json]
    F --> E
    E --> G[JSON Response]
    G --> A
```

### Component Responsibilities

| Component | Responsibility |
|---|---|
| FastAPI | Defines API routes and handles HTTP requests. |
| Pydantic | Validates patient data and defines the request schema. |
| Business logic | Handles CRUD operations, sorting, and BMI calculations. |
| `patients.json` | Stores patient records locally. |
| Uvicorn | Runs the FastAPI application. |

## Application Workflow

1. A client sends an HTTP request to a FastAPI endpoint.
2. FastAPI receives the request and validates the input where applicable.
3. The endpoint loads the existing patient records from `patients.json`.
4. The application performs the requested operation, such as creating, updating, retrieving, or deleting a record.
5. Updated records are written back to the JSON file when necessary.
6. The API returns a JSON response to the client.

## Project Structure

```text
FastAPI-Mini-Projects/
│
├── Patient_Managment_System/
│   ├── main.py              # FastAPI application and API routes
│   ├── patients.json        # Local patient records
│   └── README.md            # Patient_Managment_System project documentation
│
├
└── README.md                # Main repository documentation
```

The structure above represents the Patient_Managment_System project within the FastAPI mini-project collection. Other mini-projects can be added as separate folders.

## Getting Started

### Prerequisites

- Python 3.10 or later.
- Git.
- pip.

### 1. Clone the Repository

```bash
git clone https://github.com/CodeSterAbhi/FastAPI-Mini-Projects.git
cd FastAPI-Mini-Projects
```

### 2. Navigate to the Patient_Managment_System Project

```bash
cd Patient_Managment_System
```

### 3. Create a Virtual Environment

**Windows — Command Prompt:**

```cmd
python -m venv .venv
.venv\Scripts\activate
```

**Windows — PowerShell:**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 4. Install Dependencies

```bash
python -m pip install --upgrade pip
pip install fastapi uvicorn
```

### 5. Start the Application

Run the following command from the `Patient_Managment_System` directory:

```bash
uvicorn main:app --reload
```

The API will be available at:

| Resource | URL |
|---|---|
| API root | http://127.0.0.1:8000/ |
| Swagger UI | http://127.0.0.1:8000/docs |
| ReDoc | http://127.0.0.1:8000/redoc |

Use Swagger UI to explore and test the available endpoints interactively.

**Note:** The application reads and writes `patients.json` using a relative file path. Run Uvicorn from the `Patient_Managment_System` directory so the file can be located correctly.

## API Endpoints

The following endpoints are implemented in the current application.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Returns the application welcome message. |
| `GET` | `/about` | Returns a short description of the API. |
| `GET` | `/view` | Retrieves all patient records. |
| `GET` | `/patient/{patient_id}` | Retrieves a patient by ID. |
| `GET` | `/sort` | Sorts patient records by height, weight, or BMI. |
| `POST` | `/create` | Creates a new patient record. |
| `PUT` | `/edit/{patient_id}` | Updates an existing patient record. |
| `DELETE` | `/delete/{patient_id}` | Deletes a patient record. |

### Example Requests

#### 1. Retrieve all patients

```http
GET /view
```

#### 2. Retrieve a specific patient

```http
GET /patient/P001
```

#### 3. Create a patient

```http
POST /create
Content-Type: application/json
```

Request body:

```json
{
  "id": "P012",
  "name": "Aarav Sharma",
  "city": "Delhi",
  "age": 25,
  "gender": "male",
  "height": 1.75,
  "weight": 70
}
```

The application returns a `201 Created` response when the patient is successfully created.

#### 4. Update a patient

```http
PUT /edit/P012
Content-Type: application/json
```

Request body:

```json
{
  "weight": 72
}
```

The update model allows individual fields to be modified without resubmitting the complete patient record.

#### 5. Sort patients

Sort by weight in descending order:

```http
GET /sort?sort_by=weight&order=desc
```

Sort by BMI in ascending order:

```http
GET /sort?sort_by=bmi&order=asc
```

Supported sorting fields:

- `height`
- `weight`
- `bmi`

Supported sorting orders:

- `asc`
- `desc`

#### 6. Delete a patient

```http
DELETE /delete/P012
```

### Error Handling

The API uses HTTP exceptions to handle common error conditions.

| Scenario | HTTP Status |
|---|---|
| Patient not found | `404 Not Found` |
| Patient ID already exists | `400 Bad Request` |
| Invalid sorting field | `400 Bad Request` |
| Invalid sorting order | `400 Bad Request` |
| Invalid request data | `422 Unprocessable Entity` |

## Data Model

The application uses a Pydantic `Patient` model to define and validate patient information.

| Field | Type | Validation |
|---|---|---|
| `id` | String | Required; unique patient identifier. |
| `name` | String | Required. |
| `city` | String | Required. |
| `age` | Integer | Greater than 0 and less than 120. |
| `gender` | String | Must be `male`, `female`, or `others`. |
| `height` | Float | Required; measured in meters. |
| `weight` | Float | Required; measured in kilograms. |
| `bmi` | Float | Computed from height and weight. |
| `verdict` | String | Computed from BMI. |

The `PatientUpdate` model uses optional fields to support partial updates.

## BMI Calculation

The application calculates BMI using the following formula:

\[
BMI = \frac{Weight\ (kg)}{Height\ (m)^2}
\]

The result is rounded to two decimal places.

The application uses the following BMI categories:

| BMI Range | Category |
|---|---|
| Below 18.5 | Underweight |
| 18.5 to below 25 | Normal |
| 25 to below 30 | Overweight |
| 30 and above | Obese |

**Note:** BMI is a basic screening measure and is not a substitute for professional medical assessment.

## Limitations and Future Improvements

This project is intentionally simple and has several limitations that can be addressed as I continue learning FastAPI.

- Replace JSON file storage with a relational database such as PostgreSQL.
- Add automated tests using Pytest and FastAPI's `TestClient`.
- Improve input validation for height, weight, and patient identifiers.
- Add authentication and authorization.
- Implement pagination and filtering for patient records.
- Introduce structured logging and better error handling.
- Separate API routes, schemas, and business logic into dedicated modules.
- Add Docker support and deployment configuration.

These are potential future improvements and are not currently implemented.

## Learning Objectives

This project was developed to practice:

- Creating REST APIs using FastAPI.
- Defining and validating request data using Pydantic.
- Working with HTTP methods and status codes.
- Implementing CRUD operations.
- Handling path and query parameters.
- Managing JSON data using Python.
- Using computed fields and partial updates.
- Exploring automatically generated API documentation.

## License

This project is intended for educational and learning purposes.

No license has been specified for this project. If you plan to distribute or allow reuse of the code, consider adding an appropriate license.

---

<div align="center">

**Built by [CodeSterAbhi](https://github.com/CodeSterAbhi)**

Part of the [FastAPI Mini-Projects](https://github.com/CodeSterAbhi/FastAPI-Mini-Projects) collection.

</div>