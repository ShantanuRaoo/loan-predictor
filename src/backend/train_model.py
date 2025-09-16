import pandas as pd
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
import optuna
from xgboost import XGBClassifier
import joblib
from tqdm import tqdm # For the progress bar

# -------------------------
# 1. Load and Sample Dataset
# -------------------------
print("Loading full dataset to take a random sample...")
try:
    # Use low_memory=False to prevent DtypeWarning
    df_full = pd.read_csv(r"C:\Users\shant\Desktop\dataset.csv", low_memory=False)
    
    # --- THIS IS THE KEY CHANGE ---
    # Increase the sample size for better training
    sample_size = 300000
    
    # First, check if we have enough non-empty rows
    print(f"Total rows in dataset: {len(df_full)}")
    
    # Filter out completely empty rows (all NaN)
    df_clean = df_full.dropna(how='all')
    print(f"Rows after removing completely empty rows: {len(df_clean)}")
    
    # Check if we have enough rows for sampling
    if len(df_clean) < sample_size:
        print(f"Warning: Only {len(df_clean)} non-empty rows available, using all of them.")
        df = df_clean
    else:
        # Take random sample of non-empty rows
        df = df_clean.sample(n=sample_size, random_state=42)
        print(f"Using a random sample of {len(df)} non-empty rows.")
    
    # Verify we have the expected number of rows
    print(f"Final dataset size: {len(df)} rows")

except FileNotFoundError:
    print("Error: dataset.csv not found. Please check the file path.")
    exit()
except ValueError:
    print(f"Warning: Dataset has fewer than {sample_size} rows. Using all available rows.")
    df = df_full.copy()


# -------------------------
# 2. Select Relevant Columns
# -------------------------
features = [
    "loan_amnt", "term", "int_rate", "installment", "grade",
    "emp_length", "home_ownership", "annual_inc", "dti", "fico_range_high"
]
target = "loan_status"
required_cols = features + [target]

if not all(col in df.columns for col in required_cols):
    print("Error: One or more required columns are missing.")
    exit()

df = df[required_cols].copy()

# -------------------------
# 3. Clean Target Column
# -------------------------
valid_statuses = ["Fully Paid", "Charged Off", "Default"]
df = df[df[target].isin(valid_statuses)].copy()

df[target] = df[target].replace({
    "Fully Paid": 1,
    "Charged Off": 0,
    "Default": 0
})
df[target] = df[target].astype(int)

X = df[features]
y = df[target]

# -------------------------
# 4. Preprocessing Pipeline
# -------------------------
numeric_features = ["loan_amnt", "int_rate", "installment", "annual_inc", "dti", "fico_range_high"]
categorical_features = ["term", "grade", "emp_length", "home_ownership"]

numeric_transformer = Pipeline(steps=[("imputer", SimpleImputer(strategy="median"))])
categorical_transformer = Pipeline(steps=[
    ("imputer", SimpleImputer(strategy="most_frequent")),
    ("encoder", OneHotEncoder(handle_unknown="ignore"))
])
preprocessor = ColumnTransformer(transformers=[
    ("num", numeric_transformer, numeric_features),
    ("cat", categorical_transformer, categorical_features)
])

# -------------------------
# 5. Train-Test Split
# -------------------------
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

# -------------------------
# 6. Optuna Objective Function
# -------------------------
def objective(trial):
    params = {
        "n_estimators": trial.suggest_int("n_estimators", 200, 800),
        "max_depth": trial.suggest_int("max_depth", 4, 10),
        "learning_rate": trial.suggest_float("learning_rate", 0.01, 0.2, log=True),
        "subsample": trial.suggest_float("subsample", 0.7, 1.0),
        "colsample_bytree": trial.suggest_float("colsample_bytree", 0.7, 1.0),
        "gamma": trial.suggest_float("gamma", 0, 5),
        "random_state": 42,
        "use_label_encoder": False,
        "eval_metric": "logloss"
    }
    model = Pipeline(steps=[
        ("preprocessor", preprocessor),
        ("xgb", XGBClassifier(**params, n_jobs=-1))
    ])
    scores = cross_val_score(model, X_train, y_train, cv=3, scoring="accuracy")
    return scores.mean()

# -------------------------
# 7. Run Optuna
# -------------------------
print("Starting hyperparameter tuning with Optuna...")
study = optuna.create_study(direction="maximize")
with tqdm(total=30) as pbar:
    def callback(study, trial):
        pbar.update(1)
    study.optimize(objective, n_trials=30, callbacks=[callback])

print("\nBest Params:", study.best_params)
print(f"Best CV Accuracy: {study.best_value:.4f}")

# -------------------------
# 8. Train Final Model & Evaluate
# -------------------------
print("Training final model with best parameters...")
best_model = Pipeline(steps=[
    ("preprocessor", preprocessor),
    ("xgb", XGBClassifier(**study.best_params, random_state=42, use_label_encoder=False, eval_metric='logloss'))
])
best_model.fit(X_train, y_train)

print(f"Final Train Accuracy: {best_model.score(X_train, y_train):.4f}")
print(f"Final Test Accuracy: {best_model.score(X_test, y_test):.4f}")

# -------------------------
# 9. Save Model
# -------------------------
joblib.dump(best_model, "model2.pkl")
print("✅ Model saved as model2.pkl")
