require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const mysql = require("mysql");
const Stripe = require("stripe");
const axios = require("axios");
const { getMpesaToken, createTimestamp, createPassword, getBaseUrls } = require("./mpesa-utilis");
const OpenAI = require("openai");

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: '1mb' }));

// Configs
const PORT = process.env.PORT || 5000;
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// MySQL connection
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

db.connect(err => {
  if (err) {
    console.error("MySQL connection error:", err);
    process.exit(1);
  }
  console.log("✅ MySQL connected");
});

/* ---------- Donations CRUD ---------- */
// Create donation (food)
app.post("/api/donations/food", (req, res) => {
  const { name, foodType, quantity, location } = req.body;
  const sql = "INSERT INTO food_donations (name, foodType, quantity, location) VALUES (?, ?, ?, ?)";
  db.query(sql, [name, foodType, quantity, location], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, id: result.insertId, message: "Food donation recorded" });
  });
});

// List available food donations
app.get("/api/donations/food", (req, res) => {
  db.query("SELECT * FROM food_donations WHERE claimed = 0 ORDER BY created_at DESC", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Claim donation
app.post("/api/donations/food/:id/claim", (req, res) => {
  const id = req.params.id;
  db.query("UPDATE food_donations SET claimed = 1 WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    // Optionally: notify donor / create record
    res.json({ success: true, message: "Donation claimed" });
  });
});

/* ---------- Money donations (record after payment) ---------- */
app.post("/api/donations/money/record", (req, res) => {
  const { name, amount, paymentMethod, reference } = req.body;
  const sql = "INSERT INTO money_donations (name, amount, paymentMethod, reference) VALUES (?, ?, ?, ?)";
  db.query(sql, [name, amount, paymentMethod, reference || null], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, id: result.insertId, message: "Money donation recorded" });
  });
});

/* ---------- Stripe Payment Intent ---------- */
app.post("/api/payments/stripe/create-payment-intent", async (req, res) => {
  try {
    const { amount, currency = "usd", donorName } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ error: "Invalid amount" });

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency,
      metadata: { donorName: donorName || "Anonymous", purpose: "HungerLink donation" },
      automatic_payment_methods: { enabled: true }
    });

    res.json({ clientSecret: paymentIntent.client_secret, id: paymentIntent.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

/* ---------- M-Pesa STK Push ---------- */
app.post("/api/payments/mpesa/stkpush", async (req, res) => {
  try {
    const { phone, amount } = req.body;
    const env = process.env.MPESA_ENV || "sandbox";
    const urls = getBaseUrls(env);

    const token = await getMpesaToken(process.env.MPESA_CONSUMER_KEY, process.env.MPESA_CONSUMER_SECRET, env);

    const timestamp = createTimestamp();
    const password = createPassword(process.env.MPESA_SHORTCODE, process.env.MPESA_PASSKEY, timestamp);

    const body = {
      BusinessShortCode: process.env.MPESA_SHORTCODE,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: amount,
      PartyA: phone, // customer phone with country code e.g. 2547...
      PartyB: process.env.MPESA_SHORTCODE,
      PhoneNumber: phone,
      CallBackURL: req.body.callbackUrl || "https://your-public-domain.com/api/payments/mpesa/callback",
      AccountReference: "HungerLink Donation",
      TransactionDesc: "Donation to HungerLink"
    };

    const stkRes = await axios.post(urls.stk, body, {
      headers: { Authorization: `Bearer ${token}` }
    });

    res.json({ success: true, data: stkRes.data });
  } catch (err) {
    console.error("mpesa error:", err.response ? err.response.data : err.message);
    res.status(500).json({ error: err.message });
  }
});

// NOTE: M-Pesa callback endpoint to receive transaction confirmation from Safaricom.
// You must expose this via a public URL (ngrok for local testing)
app.post("/api/payments/mpesa/callback", (req, res) => {
  // Save callback info for reconciliation and to mark successful donations
  console.log("MPESA CALLBACK:", JSON.stringify(req.body).slice(0,2000));
  // You should parse callback and record payments into money_donations table
  res.json({ resultCode: 0, resultDesc: "Accepted" });
});

/* ---------- OpenAI endpoint (food safety & recipe tips) ---------- */
app.post("/api/ai/food-advice", async (req, res) => {
  try {
    const { foodType } = req.body;
    if (!foodType) {
        return res.status(400).json({ error: "foodType required" });
    }
    // Chat-style prompt asking for food safety tips and quick recipe
    const prompt = `You are a helpful food-safety and nutrition assistant. 
Provide concise storage/handling tips for: "${foodType}". 
Then suggest one quick recipe using that food suitable for feeding families (simple ingredients, low-cost). 
Return JSON with keys: "safety_tips" (array of short tips) and "recipe" (title + instructions + estimated servings).`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini", // placeholder — pick the model you have access to
      messages: [
        { role: "system", content: "You are a food safety and nutrition expert." },
        { role: "user", content: prompt }
      ],
      temperature: 0.2,
      max_tokens: 400
    });

    const text = response.choices?.[0]?.message?.content || response.choices?.[0]?.text || "";
    // Try to parse JSON in the assistant reply; if not JSON, return raw text too.
    let parsed = null;
    try { parsed = JSON.parse(text); } catch (e) { parsed = null; }

    res.json({ success: true, raw: text, parsed });
  } catch (err) {
    console.error("OpenAI error:", err);
    res.status(500).json({ error: err.message });
  }
});

/* ---------- Healthcheck ---------- */
app.get("/", (req, res) => res.send({ status: "HungerLink backend running" }));

app.listen(PORT, () => console.log(`🚀 Server listening on ${PORT}`));
