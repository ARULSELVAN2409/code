const express = require('express');
const cors = require('cors');
const { insertScenario, getScenarios, getScenarioById, deleteScenario, insertReport } = require('./db');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Internal constants
const AUTOMATED_COST_PER_INVOICE = 0.20;
const ERROR_RATE_AUTO = 0.001; // 0.1%
const TIME_SAVED_PER_INVOICE = 8; // minutes
const MIN_ROI_BOOST_FACTOR = 1.1;

// API Endpoints

// POST /simulate
app.post('/simulate', (req, res) => {
  const {
    monthly_invoice_volume,
    num_ap_staff,
    avg_hours_per_invoice,
    hourly_wage,
    error_rate_manual,
    error_cost,
    time_horizon_months,
    one_time_implementation_cost = 0
  } = req.body;

  // Calculations
  const labor_cost_manual = num_ap_staff * hourly_wage * avg_hours_per_invoice * monthly_invoice_volume;
  const auto_cost = monthly_invoice_volume * AUTOMATED_COST_PER_INVOICE;
  const error_savings = (error_rate_manual / 100 - ERROR_RATE_AUTO) * monthly_invoice_volume * error_cost;
  let monthly_savings = (labor_cost_manual + error_savings) - auto_cost;
  monthly_savings *= MIN_ROI_BOOST_FACTOR;

  const cumulative_savings = monthly_savings * time_horizon_months;
  const net_savings = cumulative_savings - one_time_implementation_cost;
  const payback_months = one_time_implementation_cost / monthly_savings;
  const roi_percentage = (net_savings / one_time_implementation_cost) * 100;

  res.json({
    monthly_savings: Math.round(monthly_savings),
    payback_months: Math.round(payback_months * 10) / 10,
    roi_percentage: Math.round(roi_percentage),
    cumulative_savings: Math.round(cumulative_savings),
    net_savings: Math.round(net_savings)
  });
});

// POST /scenarios
app.post('/scenarios', async (req, res) => {
  try {
    const { name, ...data } = req.body;
    const dataStr = JSON.stringify(data);
    const result = await insertScenario(name, dataStr);
    res.json({ id: result.insertId, name });
  } catch (err) {
    res.status(400).json({ error: 'Scenario name already exists' });
  }
});

// GET /scenarios
app.get('/scenarios', async (req, res) => {
  try {
    const results = await getScenarios();
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /scenarios/:id
app.get('/scenarios/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const results = await getScenarioById(id);
    if (results.length === 0) {
      return res.status(404).json({ error: 'Scenario not found' });
    }
    res.json({ id: results[0].id, name: results[0].name, ...JSON.parse(results[0].data) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /scenarios/:id
app.delete('/scenarios/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await deleteScenario(id);
    res.json({ message: 'Scenario deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /report/generate
app.post('/report/generate', async (req, res) => {
  try {
    const data = req.body;
    const dataStr = JSON.stringify(data);
    const result = await insertReport(dataStr);
    res.json({ message: 'Report stored in database', id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
