// index.js
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Load dataset
const loadsPath = path.join(__dirname, 'loads.json');
let dataset = { loads: [] };
try {
  dataset = JSON.parse(fs.readFileSync(loadsPath, 'utf-8'));
  if (!Array.isArray(dataset.loads)) dataset.loads = [];
} catch (e) {
  dataset = { loads: [] };
}

// POST webhook: expects { reference_number: "12345" }
app.post('/webhook/load-info', (req, res) => {
  const refRaw = req.body?.reference_number;

  if (refRaw === undefined || refRaw === null) {
    return res.status(400).json({
      status: 'bad_request',
      message: 'reference_number is required'
    });
  }

  const ref = String(refRaw).trim();

  if (!/^\d+$/.test(ref)) {
    return res.status(400).json({
      status: 'bad_request',
      message: 'reference_number must be digits only'
    });
  }

  const load = dataset.loads.find(l => String(l.reference_number) === ref);

  if (!load) {
    return res.json({
      status: 'not_found',
      reference_number: ref,
      message: 'No load found for the provided reference number.'
    });
  }

  return res.json({
    status: 'found',
    reference_number: ref,
    load
  });
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Webhook listening on port ${PORT}`);
});
