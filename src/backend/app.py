import pandas as pd
import joblib
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

# --- 1. Load the Model ---
# Load the trained pipeline (preprocessor + model)
# This is done once when the app starts.
try:
    model = joblib.load("model2.pkl")
    print("✅ Model loaded successfully.")
except FileNotFoundError:
    print("❌ Error: model.pkl not found. Please make sure the model file is in the same directory.")
    model = None

# --- 2. Initialize FastAPI App ---
app = FastAPI(
    title="Loan Prediction API",
    description="An API to predict loan approval using an XGBoost model.",
    version="1.0.0"
)

# --- 3. Configure CORS ---
# This allows your HTML frontend to communicate with this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for development
    allow_credentials=True,
    allow_methods=["*"],  # Allows all HTTP methods
    allow_headers=["*"],  # Allows all headers
)

# --- 4. Define Input Schema with Pydantic ---
# This ensures the incoming data has the correct format and types.
# The field names MUST match the feature names used during training.
class LoanApplication(BaseModel):
    loan_amnt: float = Field(..., example=10000.0, description="The requested loan amount.")
    term: str = Field(..., example="36 months", description="The term of the loan (e.g., '36 months').")
    int_rate: float = Field(..., example=11.44, description="The interest rate for the loan.")
    installment: float = Field(..., example=329.45, description="The monthly loan installment.")
    grade: str = Field(..., example="B", description="The loan grade (e.g., 'A', 'B', 'C').")
    emp_length: str = Field(..., example="10+ years", description="The borrower's employment length.")
    home_ownership: str = Field(..., example="RENT", description="The borrower's home ownership status.")
    annual_inc: float = Field(..., example=65000.0, description="The borrower's annual income.")
    dti: float = Field(..., example=18.6, description="Debt-to-Income ratio.")
    fico_range_high: float = Field(..., example=739.0, description="The upper bound of the FICO credit score.")

# --- 5. Define API Endpoints ---
@app.get("/")
def read_root():
    """A simple endpoint to check if the API is running."""
    return {"status": "ok", "message": "Loan Prediction API is running!"}

@app.post("/predict")
def predict(application: LoanApplication):
    """
    Predicts loan status (Approved/Denied) based on application data.
    """
    if model is None:
        raise HTTPException(status_code=500, detail="Model is not loaded. Cannot make predictions.")

    try:
        # Convert the incoming Pydantic model to a dictionary
        input_data = application.dict()
        
        # Create a pandas DataFrame from the dictionary
        # The model pipeline expects a DataFrame as input
        input_df = pd.DataFrame([input_data])
        
        # The .predict() method will automatically apply the entire pipeline
        # (imputation, one-hot encoding, and XGBoost prediction)
        prediction = model.predict(input_df)
        
        # The model outputs 1 for "Fully Paid" and 0 for "Charged Off"
        result = int(prediction[0])
        
        # Get the probability of the positive class (1)
        probability = model.predict_proba(input_df)[0][1]

        return {
            "prediction": result,
            "prediction_label": "Loan Approved" if result == 1 else "Loan Denied",
            "confidence_score": float(probability)
        }
    except Exception as e:
        # Log the error for debugging
        print(f"❌ An error occurred during prediction: {e}")
        # Return a user-friendly error response
        raise HTTPException(status_code=500, detail=f"An error occurred during prediction: {str(e)}")

# --- 6. (Optional) Main block to run the app directly ---
if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
