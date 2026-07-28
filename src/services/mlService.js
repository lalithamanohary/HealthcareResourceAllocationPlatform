const axios = require("axios");

const mlClient = axios.create({
  baseURL: process.env.ML_SERVICE_URL || "http://127.0.0.1:8000",
  timeout: 8000
});

const predictDemand = async (history = []) => {
  try {
    const { data } = await mlClient.post("/predict-demand", {
      history,
      forecast_days: 1
    });
    return data;
  } catch (error) {
    // Fallback keeps backend resilient if ML service is down.
    const recent = Array.isArray(history) ? history.slice(-7) : [];
    const avg = recent.length
      ? recent.reduce((sum, item) => sum + Number(item || 0), 0) / recent.length
      : 20;
    return {
      predicted_patients: Math.max(1, Math.round(avg)),
      forecast: [Math.max(1, Math.round(avg))],
      model: "fallback-average"
    };
  }
};

const classifyEmergency = async (vitals) => {
  try {
    const { data } = await mlClient.post("/classify-emergency", vitals);
    return data;
  } catch (error) {
    const {
      heart_rate = 80,
      systolic_bp = 120,
      oxygen_saturation = 98,
      respiratory_rate = 16
    } = vitals || {};

    const isHigh =
      heart_rate > 130 ||
      systolic_bp < 90 ||
      oxygen_saturation < 90 ||
      respiratory_rate > 28;

    const isMedium =
      heart_rate > 110 ||
      systolic_bp < 100 ||
      oxygen_saturation < 94 ||
      respiratory_rate > 22;

    return {
      level: isHigh ? "High" : isMedium ? "Medium" : "Low",
      confidence: 0.55,
      model: "fallback-rules"
    };
  }
};

module.exports = { predictDemand, classifyEmergency };

