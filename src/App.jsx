import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import Confetti from "react-confetti";
import Chart from "chart.js/auto";

// PredictionChart component
function PredictionChart({ score }) {
    const chartRef = useRef(null);
    const chartInstance = useRef(null);

    useEffect(() => {
        if (chartRef.current) {
            if (chartInstance.current) {
                chartInstance.current.destroy(); // Destroy old chart before creating new one
            }
            const ctx = chartRef.current.getContext('2d');
            chartInstance.current = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: ['Confidence', 'Risk'],
                    datasets: [{
                        data: [score * 100, (1 - score) * 100],
                        backgroundColor: ['#2563eb', '#e5e7eb'],
                        borderColor: '#ffffff',
                        borderWidth: 4,
                    }]
                },
                options: {
                    responsive: true,
                    cutout: '70%',
                    plugins: {
                        legend: { display: false },
                        tooltip: { enabled: false }
                    }
                }
            });
        }
    }, [score]);

    return (
        <div className="relative w-48 h-48 mx-auto">
            <canvas ref={chartRef}></canvas>
            <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-3xl font-bold text-blue-700">{(score * 100).toFixed(1)}%</span>
            </div>
        </div>
    );
}

function App() {
  const [showForm, setShowForm] = useState(true); // Start with the form shown
  const [formData, setFormData] = useState({
    loan_amnt: 15000,
    term: "36 months",
    int_rate: 12.5,
    installment: 450.75,
    grade: "B",
    emp_length: "10+ years",
    home_ownership: "RENT",
    annual_inc: 80000,
    dti: 22.4,
    fico_range_high: 724,
  });

  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    const numKeys = ["loan_amnt", "int_rate", "installment", "annual_inc", "dti", "fico_range_high"];
    setFormData({
      ...formData,
      [name]: numKeys.includes(name) ? parseFloat(value) || 0 : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "An unknown error occurred.");
      }
      
      const data = await response.json();
      setResult(data);

    } catch (err) {
      console.error("Error fetching prediction:", err);
      setError("Failed to get a prediction. Please check your connection or try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-4">
      <main className="w-full max-w-4xl p-8 bg-white rounded-2xl shadow-xl">
        <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">Loan Eligibility Predictor</h1>
            <p className="text-gray-500 mt-2">Enter the applicant's details below to get a prediction.</p>
        </div>

        {/* Display Form or Result based on state */}
        {!result ? (
           <motion.form
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            id="loan-form" 
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
           >
            {/* Numerical Features */}
            <div>
                <label htmlFor="loan_amnt" className="block font-medium text-gray-700 mb-1">Loan Amount ($)</label>
                <input type="number" id="loan_amnt" name="loan_amnt" value={formData.loan_amnt} onChange={handleChange} className="input" placeholder="e.g., 15000" required step="any"/>
            </div>
            <div>
                <label htmlFor="annual_inc" className="block font-medium text-gray-700 mb-1">Annual Income ($)</label>
                <input type="number" id="annual_inc" name="annual_inc" value={formData.annual_inc} onChange={handleChange} className="input" placeholder="e.g., 80000" required step="any"/>
            </div>
            <div>
                <label htmlFor="int_rate" className="block font-medium text-gray-700 mb-1">Interest Rate (%)</label>
                <input type="number" id="int_rate" name="int_rate" value={formData.int_rate} onChange={handleChange} className="input" placeholder="e.g., 12.5" required step="any"/>
            </div>
            <div>
                <label htmlFor="installment" className="block font-medium text-gray-700 mb-1">Monthly Installment ($)</label>
                <input type="number" id="installment" name="installment" value={formData.installment} onChange={handleChange} className="input" placeholder="e.g., 450.75" required step="any"/>
            </div>
             <div>
                <label htmlFor="dti" className="block font-medium text-gray-700 mb-1">Debt-to-Income Ratio (DTI)</label>
                <input type="number" id="dti" name="dti" value={formData.dti} onChange={handleChange} className="input" placeholder="e.g., 22.4" required step="any"/>
            </div>
            <div>
                <label htmlFor="fico_range_high" className="block font-medium text-gray-700 mb-1">FICO Score (Upper Range)</label>
                <input type="number" id="fico_range_high" name="fico_range_high" value={formData.fico_range_high} onChange={handleChange} className="input" placeholder="e.g., 724" required step="any"/>
            </div>

            {/* Categorical Features */}
            <div>
                <label htmlFor="term" className="block font-medium text-gray-700 mb-1">Loan Term</label>
                <select id="term" name="term" value={formData.term} onChange={handleChange} className="input" required>
                    <option value="36 months">36 months</option>
                    <option value="60 months">60 months</option>
                </select>
            </div>
            <div>
                <label htmlFor="grade" className="block font-medium text-gray-700 mb-1">Loan Grade</label>
                <select id="grade" name="grade" value={formData.grade} onChange={handleChange} className="input" required>
                    <option value="A">A</option><option value="B">B</option><option value="C">C</option>
                    <option value="D">D</option><option value="E">E</option><option value="F">F</option><option value="G">G</option>
                </select>
            </div>
            <div>
                <label htmlFor="emp_length" className="block font-medium text-gray-700 mb-1">Employment Length</label>
                <select id="emp_length" name="emp_length" value={formData.emp_length} onChange={handleChange} className="input" required>
                    <option value="< 1 year">{"< 1 year"}</option><option value="1 year">1 year</option><option value="2 years">2 years</option>
                    <option value="3 years">3 years</option><option value="4 years">4 years</option><option value="5 years">5 years</option>
                    <option value="6 years">6 years</option><option value="7 years">7 years</option><option value="8 years">8 years</option>
                    <option value="9 years">9 years</option><option value="10+ years">10+ years</option>
                </select>
            </div>
            <div>
                <label htmlFor="home_ownership" className="block font-medium text-gray-700 mb-1">Home Ownership</label>
                <select id="home_ownership" name="home_ownership" value={formData.home_ownership} onChange={handleChange} className="input" required>
                    <option value="MORTGAGE">MORTGAGE</option><option value="RENT">RENT</option>
                    <option value="OWN">OWN</option><option value="ANY">ANY</option>
                </select>
            </div>
            
            {/* Error Message Display */}
            <div className="md:col-span-2 text-center">
                {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
            </div>

            {/* Submit Button */}
            <div className="md:col-span-2 text-center">
                <button type="submit" disabled={isLoading} className="w-full md:w-1/2 px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all disabled:bg-gray-400">
                    {isLoading ? "Analyzing..." : "Get Prediction"}
                </button>
            </div>
          </motion.form>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
            {result.prediction === 1 && <Confetti />}
            <div className={`p-6 rounded-lg ${result.prediction === 1 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {result.prediction === 1 ? 
                    <FaCheckCircle className="text-green-500 text-6xl mx-auto mb-4 animate-bounce" /> :
                    <FaTimesCircle className="text-red-500 text-6xl mx-auto mb-4" />
                }
                <h2 className="text-2xl font-bold mb-2">{result.prediction_label}</h2>
                <p className="text-lg">
                    There is a <strong>{(result.confidence_score * 100).toFixed(2)}%</strong> probability of the loan being fully paid.
                </p>
                {result.prediction === 0 && <p className="text-sm mt-2">(A lower confidence score indicates a higher risk of charge-off.)</p>}
            </div>
            
            {/* Prediction Chart */}
            <div className="mt-8">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">Confidence Visualization</h3>
                <PredictionChart score={result.confidence_score} />
                <p className="text-sm text-gray-600 mt-2">
                    Confidence of Loan Being Fully Paid
                </p>
            </div>
            
            <button onClick={() => setResult(null)} className="mt-8 px-6 py-2 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-700 transition-all">
                Check Another Applicant
            </button>
          </motion.div>
        )}
      </main>
    </div>
  );
}

export default App;
