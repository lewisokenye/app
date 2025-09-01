// utility functions for Daraja OAuth & STK Push
const axios = require("axios");

function getBaseUrls(env) {
  if (env === "production") {
    return {
      oauth: "https://api.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
      stk: "https://api.safaricom.co.ke/mpesa/stkpush/v1/processrequest"
    };
  }
  // sandbox
  return {
    oauth: "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
    stk: "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest"
  };
}

async function getMpesaToken(consumerKey, consumerSecret, env) {
  const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64");
  const urls = getBaseUrls(env);
  const res = await axios.get(urls.oauth, {
    headers: { Authorization: `Basic ${auth}` }
  });
  return res.data.access_token;
}

function createTimestamp() {
  const d = new Date();
  const YYYY = d.getFullYear().toString();
  const MM = (d.getMonth()+1).toString().padStart(2,'0');
  const DD = d.getDate().toString().padStart(2,'0');
  const hh = d.getHours().toString().padStart(2,'0');
  const mm = d.getMinutes().toString().padStart(2,'0');
  const ss = d.getSeconds().toString().padStart(2,'0');
  return `${YYYY}${MM}${DD}${hh}${mm}${ss}`;
}

function createPassword(shortcode, passkey, timestamp) {
  return Buffer.from(shortcode + passkey + timestamp).toString('base64');
}

module.exports = {
  getBaseUrls,
  getMpesaToken,
  createTimestamp,
  createPassword
};
