# loan-predictor
This project is a machine learning-based web application designed to predict whether a loan application should be approved or rejected.

# Loan Status Predictor 🏦

[![Python](https.shields.io/badge/Python-3.8%2B-blue.svg)]()
[![Flask](https.shields.io/badge/Flask-2.0-hotpink.svg)]()
[![Scikit-learn](https.shields.io/badge/scikit--learn-0.24-orange.svg)]()
[![XGBoost](https.shields.io/badge/XGBoost-1.5-green.svg)]()

---

### ## 📝 Overview

This project is a machine learning-based web application designed to predict whether a loan application should be approved or rejected. The primary goal is to automate and improve the accuracy of the loan approval process, helping financial institutions reduce risk, increase efficiency, and make faster, data-driven decisions. By analyzing historical applicant data, the model learns the key factors that distinguish between low-risk and high-risk applicants.

This project was developed as part of a summer industrial training at the **Academy of Skill Development (ASD)**.

### ## ✨ Key Features

* **End-to-End Data Preprocessing**: Implements robust strategies for handling missing values and encoding categorical data to prepare it for the model.
* **Comparative Model Training**: Trains and evaluates multiple classification algorithms, including Logistic Regression, Random Forest, and XGBoost, to find the best performer.
* **High-Accuracy Predictions**: Utilizes a fine-tuned **XGBoost** model as the final predictor, chosen for its superior performance and reliability.
* **Interactive Web Interface**: Features a user-friendly web application built with React and Vite for the frontend and a Python backend.

### ## 🛠️ Technology Stack

The project leverages a modern stack for data science and web development:

* **Backend**: Python, Flask/FastAPI, Uvicorn
* **Frontend**: React, Vite, HTML, CSS
* **Machine Learning & Data Science**:
    * **Pandas & NumPy**: For efficient data manipulation and numerical operations.
    * **Scikit-learn**: For data preprocessing and building baseline models.
    * **XGBoost**: For training the final high-performance prediction model.
    * **Pickle**: For serializing the trained model to be used in the web app.


### ## 📁 Project Structure

The project is organized with a clear and modular file structure:

````
src/
├── backend/
│   ├── __pycache__/
│   ├── app.py              # Main Flask/FastAPI server to handle API requests
│   ├── loan_model.pkl      # The saved (serialized) machine learning model
│   ├── model.pkl           # (Potentially another version of the saved model)
│   ├── model2.pkl          # (Potentially another version of the saved model)
│   ├── requirements.txt    # Backend Python dependencies
│   └── train_model.py      # Script to train the machine learning model
│
├── App.jsx                 # Main React component for the application UI
├── index.css               # Global CSS styles
├── main.jsx                # The entry point for the React application
├── .env                    # Environment variables
├── index.html              # The main HTML file for the Vite project
├── package.json            # Frontend dependencies and scripts
├── tailwind.config.js      # Configuration for Tailwind CSS
└── vite.config.js          # Configuration for the Vite build tool
````

### ## 🚀 Getting Started

Follow these instructions to set up and run the project on your local machine.

#### ### Prerequisites

* Python 3.8 or higher
* Node.js and npm
* Git installed on your machine

#### ### Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone [https://github.com/your-username/loan-predictor-project.git](https://github.com/your-username/loan-predictor-project.git)
    cd loan-predictor-project
    ```

2.  **Set up the Backend:**
    It's recommended to create a virtual environment for Python.
    ```bash
    # Navigate to the backend directory
    cd backend

    # Create and activate a virtual environment
    python3 -m venv venv
    source venv/bin/activate  # On Windows, use `venv\Scripts\activate`

    # Install backend dependencies
    pip install -r ../requirements.txt
    ```

3.  **Set up the Frontend:**
    ```bash
    # Navigate to the frontend directory from the root
    cd ../frontend

    # Install frontend dependencies
    npm install
    ```

### ## 🏃 How to Run the Application in Development Mode

For development, run the React frontend and the Python backend on separate servers. This allows for features like hot-reloading on the frontend.

#### #### 1. Run the Backend Server

1.  Open a terminal and navigate to the `backend` directory:
    ```bash
    cd path/to/your/project/backend
    ```
2.  Activate your virtual environment if it's not already active:
    ```bash
    source venv/bin/activate
    ```
3.  Run the Uvicorn server (assuming your main file is `main.py` and the FastAPI instance is `app`):
    ```bash
    uvicorn main:app --reload
    ```
    This will start the backend server, typically on **`http://127.0.0.1:8000`**.

#### #### 2. Run the Frontend Dev Server

1.  Open a **new** terminal and navigate to the `frontend` directory:
    ```bash
    cd path/to/your/project/frontend
    ```
2.  Start the Vite development server:
    ```bash
    npm run dev
    ```
3.  This will start the frontend, usually on a different port like **`http://localhost:5173`**. You can now access this URL in your browser to use the application.

### ## 🎯 Future Scope

While this project is a fully functional prototype, there are several avenues for future enhancements:

* **Cloud Deployment**: Deploy the application on a cloud platform like AWS or Heroku to make it publicly accessible and scalable.
* **Model Monitoring & Retraining**: Implement a system to monitor the model's performance in real-time and a pipeline to periodically retrain it with new data.
* **Explainable AI (XAI)**: Integrate tools like SHAP or LIME to provide explanations for each prediction, which is crucial for transparency and regulatory compliance in the financial sector.

````


The project is organized with a clear and modular file structure:
