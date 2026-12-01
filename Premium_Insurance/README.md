# Premium Insurance Category Prediction

A machine-learning-powered web application that predicts a user's insurance premium category — **Low, Medium, or High** — from demographic, lifestyle, and financial information.

The project focuses on building a **FastAPI backend** that validates user input, derives model features, runs a trained classification pipeline, and returns a prediction with confidence and class probabilities. A lightweight web interface provides a convenient way to submit inputs and view the result.

## Screenshots

### Low Premium Prediction

![Low premium prediction](screenshots/screenshot1.png)

### Medium Premium Prediction

![Medium premium prediction](screenshots/screenshot2.png)

> Make sure the screenshot files are placed in the `screenshots/` directory and use the filenames shown above. If they have a different image extension, update the paths accordingly.

## Features

- **FastAPI backend** with separate routes for the web interface, health check, and prediction.
- **Pydantic input validation** for age, height, weight, income, smoking status, city, and occupation.
- **Computed features** generated from user input:
  - Body Mass Index (BMI)
  - Age group
  - Lifestyle risk
  - City tier
- **Machine-learning inference** using a serialized scikit-learn pipeline.
- **Prediction confidence** and probability estimates for each premium category.
- **Interactive frontend** for entering user details and viewing the prediction.
- **Health endpoint** that reports API status, model version, and whether the model is loaded.

## Technology Stack

| Component | Technologies |
|---|---|
| Backend API | Python, FastAPI |
| Input validation | Pydantic |
| Data processing | Pandas |
| Machine learning | scikit-learn, Random Forest |
| Preprocessing | ColumnTransformer, OneHotEncoder |
| Model serialization | Pickle |
| Frontend | HTML, CSS, JavaScript |
| Server | Uvicorn |

## How It Works

The application follows a simple inference workflow:

1. The user submits personal and lifestyle details through the web interface or API.
2. FastAPI receives the request and validates it using the `UserInput` Pydantic model.
3. The model computes derived features such as BMI, age group, lifestyle risk, and city tier.
4. The backend prepares the feature set expected by the trained model.
5. The serialized scikit-learn pipeline predicts the premium category and class probabilities.
6. The API returns the prediction, confidence score, and probability distribution.

## Backend Design

### 1. Input Validation and Feature Engineering

The `UserInput` model defines the accepted request fields and validates their values.

| Input | Validation / purpose |
|---|---|
| `age` | Integer greater than 0 and less than 120 |
| `weight` | Positive numeric value, in kilograms |
| `height` | Positive numeric value below 2.5, in metres |
| `income_lpa` | Positive annual income, in lakhs |
| `smoker` | Boolean |
| `city` | City name, normalized by trimming whitespace and applying title case |
| `occupation` | Restricted to the supported occupation values |

The model also calculates these fields automatically:

- **BMI:** `weight / height²`
- **Age group:** `young`, `adult`, `middle_aged`, or `senior`
- **Lifestyle risk:** `low`, `medium`, or `high`, based on smoking status and BMI
- **City tier:** `1`, `2`, or `3`, based on the configured city lists

These computed fields allow the API to transform raw user details into the features used by the model.

### 2. Prediction Pipeline

The model notebook builds a scikit-learn pipeline using:

- `ColumnTransformer` to process categorical and numeric features
- `OneHotEncoder` for categorical features
- `RandomForestClassifier` for classification

The model uses the following features:

`bmi`, `age_group`, `lifestyle_risk`, `city_tier`, `income_lpa`, and `occupation`

The target variable is `insurance_premium_category`.

The notebook splits the dataset into training and testing sets using an 80/20 split and a fixed random state of `42`. The trained pipeline is serialized using Pickle and loaded by the backend for inference.

### 3. Prediction Response

The prediction function returns:

| Field | Description |
|---|---|
| `predicted_category` | Predicted premium category |
| `confidence` | Probability associated with the predicted class |
| `class_probabilities` | Probability distribution across the model's classes |

The probabilities are rounded to four decimal places.

## API Endpoints

### `GET /`

Serves the frontend HTML page.

### `GET /health`

Returns the API status, model version, and model-loading status.

Example response:

```json
{
  "status": "OK",
  "version": "1.0.0",
  "model_loaded": true
}
```

### `POST /predict`

Accepts user details and returns the predicted premium category.

Example request:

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

The API derives the model features from these values before performing inference.

Example prediction payload:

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

The values above illustrate the response format; actual results depend on the submitted input and the trained model.

## Project Structure

```text
Premium_Insurance/
├── app.py
├── requirements.txt
├── config/
│   └── city_tier.py
├── data/
├── model/
│   ├── model.pkl
│   └── predict.py
├── notebooks/
│   └── model.ipynb
├── schema/
│   ├── user_input.py
│   └── prediction_response.py
├── static/
│   └── index.html
└── screenshots/
    ├── screenshot1.png
    └── screenshot2.png
```

The `model.pkl` file is the serialized machine-learning pipeline used for prediction. The `schema/` directory contains the request and response models, while `config/` contains the city-tier configuration.

## Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/CodeSterAbhi/FastAPI-Mini-Projects.git
cd FastAPI-Mini-Projects/Premium_Insurance
```

### 2. Create and activate a virtual environment

```bash
python -m venv .venv
```

On Windows:

```bash
.venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Start the FastAPI server

```bash
uvicorn app:app --reload
```

### 5. Open the application

- Web application: `http://127.0.0.1:8000`
- Interactive API documentation: `http://127.0.0.1:8000/docs`
- Health check: `http://127.0.0.1:8000/health`

## Dataset and Limitations

This project uses a relatively small dataset. The model's predictions should therefore be treated as a **demonstration of a machine-learning inference workflow**, not as a reliable insurance underwriting decision.

The application does not replace professional insurance assessment. Its output depends on the dataset, feature engineering rules, and trained model.

## Possible Improvements

- Add automated tests for input validation, prediction logic, and API routes.
- Improve error handling and return consistent error response schemas.
- Add model evaluation details and documented metrics.
- Track model versions and manage model artifacts more systematically.
- Add authentication and request monitoring if the application is exposed publicly.
- Expand and validate the dataset before using the model for real-world decisions.

## Learning Outcomes

This project demonstrates practical experience with:

- Designing REST endpoints using FastAPI
- Validating request data with Pydantic
- Creating computed fields and feature-engineering rules
- Integrating a trained scikit-learn pipeline into an API
- Returning class predictions and probability estimates
- Serving a frontend through FastAPI's static-file support
- Organizing a machine-learning application into separate modules

## Disclaimer

This project is intended for educational and portfolio purposes. It is not an official insurance product and should not be used to make financial, medical, or underwriting decisions.