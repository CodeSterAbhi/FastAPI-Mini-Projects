 <div align="center">

# 🛡️ Premium Insurance Category Prediction

**A machine-learning application that predicts an insurance premium category through a FastAPI backend and a web-based interface.**

[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Scikit-learn](https://img.shields.io/badge/Scikit--learn-Machine%20Learning-F7931E?logo=scikitlearn&logoColor=white)](https://scikit-learn.org/)
[![Pydantic](https://img.shields.io/badge/Pydantic-Data%20Validation-E92063?logo=pydantic&logoColor=white)](https://docs.pydantic.dev/)

[**API Documentation**](http://127.0.0.1:8000/docs) · [**Health Check**](http://127.0.0.1:8000/health)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Features](#features)
- [Prediction Workflow](#prediction-workflow)
  - [Input Validation and Feature Engineering](#input-validation-and-feature-engineering)
  - [Model Inference](#model-inference)
  - [Prediction Output](#prediction-output)
- [System Architecture](#system-architecture)
- [Application Workflow](#application-workflow)
- [Technology Stack](#technology-stack)
- [Repository Structure](#repository-structure)
- [Getting Started](#getting-started)
- [API Endpoints](#api-endpoints)
- [Request and Response Examples](#request-and-response-examples)
- [Configuration and Notes](#configuration-and-notes)
- [Limitations and Future Improvements](#limitations-and-future-improvements)
- [Acknowledgements](#acknowledgements)
- [License](#license)

---

## Overview

**Premium Insurance Category Prediction** is a machine-learning application that classifies a user’s insurance premium category as **Low, Medium, or High** based on demographic, lifestyle, and financial information.

The project focuses on integrating a trained machine-learning model with a **FastAPI backend**. The API validates incoming data, derives additional features, prepares the input for the model, and returns a prediction along with confidence and class-probability information.

A web interface provides a convenient way to enter user details and view the prediction. The frontend was generated with an AI coding tool; the primary development focus of this project is the backend API and its machine-learning integration.

## Screenshots

### Low Premium Prediction

![Premium prediction interface showing a Low premium result](screenshots/screenshot1.png)

### Medium Premium Prediction

![Premium prediction interface showing a Medium premium result](screenshots/screenshot2.png)

The screenshots show the application interface, including user-input fields, the predicted category, confidence information, and class-probability visualization.

## Features

- FastAPI backend for machine-learning inference.
- Pydantic-based request validation.
- Computed features derived from raw user details.
- BMI calculation from height and weight.
- Age-group classification.
- Lifestyle-risk classification using smoking status and BMI.
- City-tier assignment using configured city lists.
- Scikit-learn model loaded from a serialized Pickle artifact.
- Prediction confidence and class probabilities.
- Health-check endpoint with API status and model version.
- Web interface served by FastAPI.
- Separate modules for request schema, response schema, and prediction logic.

## Prediction Workflow

The application uses a trained classification pipeline to map user details to a premium category. The model receives engineered features rather than relying only on the raw form values.

### Input Validation and Feature Engineering

The `UserInput` Pydantic model defines and validates the request fields.

| Field | Description |
|---|---|
| `age` | User’s age; must be greater than 0 and less than 120 |
| `weight` | User’s weight in kilograms; must be positive |
| `height` | User’s height in metres; must be positive and less than 2.5 |
| `income_lpa` | Annual income in lakhs; must be positive |
| `smoker` | Whether the user smokes |
| `city` | City name, normalized by trimming whitespace and applying title case |
| `occupation` | Must match one of the supported occupation categories |

The schema also defines computed fields:

| Computed feature | Logic |
|---|---|
| `bmi` | `weight / height²` |
| `age_group` | Categorizes age as `young`, `adult`, `middle_aged`, or `senior` |
| `lifestyle_risk` | Derives `low`, `medium`, or `high` from smoking status and BMI |
| `city_tier` | Assigns tier 1, 2, or 3 using the configured city lists |

The lifestyle-risk rules currently implemented are:

- **High:** user smokes and BMI is greater than 30.
- **Medium:** user smokes, or BMI is greater than 27.
- **Low:** neither condition applies.

The age groups are:

- `young`: below 25
- `adult`: 25 to below 45
- `middle_aged`: 45 to below 60
- `senior`: 60 and above

City-tier assignment is based on the city lists in `config/city_tier.py`. Cities not found in either configured list are assigned tier 3.

### Model Inference

The prediction logic is implemented in `model/predict.py`.

The backend:

1. Loads the serialized model from `model/model.pkl`.
2. Receives the engineered feature dictionary.
3. Converts the dictionary into a one-row Pandas DataFrame.
4. Uses the model to predict the premium category.
5. Calls `predict_proba()` to obtain class probabilities.
6. Associates each probability with its corresponding model class.
7. Returns the predicted category, confidence, and probability distribution.

The model version is currently defined as `1.0.0`.

### Prediction Output

The prediction function returns three main values:

| Field | Description |
|---|---|
| `predicted_category` | Predicted premium category |
| `confidence` | Probability associated with the predicted class |
| `class_probabilities` | Probability for each class returned by the model |

The confidence and class probabilities are rounded to four decimal places.

## System Architecture

```mermaid
flowchart TD
    U[User] --> UI[Web Interface]
    UI -->|POST /predict| API[FastAPI Backend]

    API --> SCHEMA[UserInput Schema]
    SCHEMA --> VALID[Input Validation]
    VALID --> FEATURES[Computed Features]

    FEATURES --> PREDICT[Prediction Module]
    PREDICT --> MODEL[Serialized ML Model]
    MODEL --> RESULT[Prediction and Probabilities]

    RESULT --> RESPONSE[Prediction Response]
    RESPONSE --> UI

    UI -->|GET /health| HEALTH[Health Check]
    HEALTH --> STATUS[API Status and Model Version]
```

### Component Responsibilities

| Component | Responsibility |
|---|---|
| `app.py` | Creates the FastAPI application, serves the frontend, and defines API routes |
| `schema/user_input.py` | Validates user input and calculates derived features |
| `schema/prediction_response.py` | Defines the prediction response structure |
| `model/predict.py` | Loads the model and performs inference |
| `model/model.pkl` | Serialized trained machine-learning model |
| `config/city_tier.py` | Stores the city lists used for city-tier assignment |
| `static/` | Contains the frontend files served by FastAPI |

## Application Workflow

1. The user opens the web application.
2. The frontend collects age, income, weight, height, city, occupation, and smoking status.
3. The frontend submits the information to `POST /predict`.
4. FastAPI validates the request using the `UserInput` model.
5. Pydantic computes BMI, age group, lifestyle risk, and city tier.
6. The backend creates the feature dictionary expected by the model.
7. The prediction module runs the trained model and obtains class probabilities.
8. FastAPI returns the prediction result.
9. The frontend displays the predicted premium category and confidence information.

## Technology Stack

| Area | Technologies |
|---|---|
| Language | Python |
| Backend API | FastAPI |
| Data validation | Pydantic |
| Data processing | Pandas |
| Machine learning | Scikit-learn |
| Model serialization | Pickle |
| Frontend | HTML, CSS, JavaScript |
| ASGI server | Uvicorn |

## Repository Structure

```text
Premium_Insurance/
│
├── app.py
├── requirements.txt
│
├── config/
│   └── city_tier.py
│
├── data/
│
├── model/
│   ├── model.pkl
│   └── predict.py
│
├── notebooks/
│   └── model.ipynb
│
├── schema/
│   ├── user_input.py
│   └── prediction_response.py
│
├── static/
│   └── index.html
│
├── screenshots/
│   ├── screenshot1.png
│   └── screenshot2.png
│
└── README.md
```

The screenshot filenames and extensions in this tree should match the actual files in your `screenshots/` folder.

## Getting Started

### Prerequisites

- Python installed.
- Git and pip.
- The project files, including the trained model artifact.

### 1. Navigate to the Project Directory

If you have cloned the mini-project collection:

```bash
cd FastAPI-Mini-Projects/Premium_Insurance
```

### 2. Create and Activate a Virtual Environment

**Windows — Command Prompt:**

```bash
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

### 3. Install Dependencies

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 4. Start the FastAPI Application

Run the following command from the `Premium_Insurance` directory:

```bash
uvicorn app:app --reload
```

The application will be available at:

- Web application: `http://127.0.0.1:8000`
- Interactive API documentation: `http://127.0.0.1:8000/docs`
- Health check: `http://127.0.0.1:8000/health`

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/` | Serves the web interface |
| `GET` | `/health` | Returns API status, model version, and model-loading status |
| `POST` | `/predict` | Validates user input and predicts the premium category |

### Health Check

```http
GET /health
```

Example response:

```json
{
  "status": "OK",
  "version": "1.0.0",
  "model_loaded": true
}
```

## Request and Response Examples

### Prediction Request

```http
POST /predict
Content-Type: application/json
```

```json
{
  "age": 32,
  "weight": 96,
  "height": 1.8,
  "income_lpa": 7.5,
  "smoker": true,
  "city": "Ranchi",
  "occupation": "government_job"
}
```

The backend derives BMI, age group, lifestyle risk, and city tier from the submitted values before passing the features to the model.

### Prediction Result

The prediction module returns data in this form:

```json
{
  "predicted_category": "Low",
  "confidence": 0.59,
  "class_probabilities": {
    "Low": 0.59,
    "Medium": 0.33,
    "High": 0.08
  }
}
```

This is an illustrative response format. The actual prediction and probabilities depend on the input and the trained model.

## Configuration and Notes

- **Model artifact:** The backend loads `model/model.pkl` when the prediction module is imported.
- **Model version:** The current version is defined as `1.0.0` in `model/predict.py`.
- **Input categories:** The `occupation` field accepts only the values declared in the `UserInput` schema.
- **City tiers:** City classification depends on the lists maintained in `config/city_tier.py`.
- **BMI:** BMI is used as one of the model features and as part of the lifestyle-risk rule. It is not a medical assessment.
- **Dataset:** The dataset is limited in size, so model performance and generalization may be constrained.
- **Git ignore:** The project uses the shared `.gitignore` at the mini-project collection’s root; it is not repeated in this project’s structure.

## Limitations and Future Improvements

- Evaluate the model on a larger and more representative dataset.
- Add documented evaluation metrics and model-validation results.
- Add automated tests for the request schema, feature engineering, prediction module, and API endpoints.
- Use a consistent error-response schema for failed predictions.
- Add structured logging and monitoring.
- Add model versioning and more systematic artifact management.
- Consider authentication and request protection before exposing the API publicly.
- Improve the separation of frontend assets if the interface grows.

These are possible future improvements, not features currently implemented.

## Acknowledgements

- [FastAPI](https://fastapi.tiangolo.com/) for the backend API framework.
- [Pydantic](https://docs.pydantic.dev/) for request validation and computed fields.
- [Scikit-learn](https://scikit-learn.org/) for the machine-learning pipeline.
- [Pandas](https://pandas.pydata.org/) for preparing model input data.

## License

No license has been specified for this project. Unless a license is added, the repository’s reuse and redistribution terms are not explicitly granted.

---

<div align="center">

**Built by [CodeSterAbhi](https://github.com/CodeSterAbhi)**

</div>
