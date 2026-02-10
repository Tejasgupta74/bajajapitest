import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json({ limit: "1mb" }));

const EMAIL = process.env.OFFICIAL_EMAIL || "your_email@chitkara.edu.in";

const ai = new GoogleGenAI({});

const fibonacci = (n) => {
  if (!Number.isInteger(n) || n < 0) throw new Error("Invalid fibonacci input");
  const arr = [];
  let a = 0, b = 1;
  for (let i = 0; i < n; i++) {
    arr.push(a);
    [a, b] = [b, a + b];
  }
  return arr;
};

const isPrime = (num) => {
  if (num <= 1) return false;
  for (let i = 2; i * i <= num; i++) if (num % i === 0) return false;
  return true;
};

const primesFromArray = (arr) =>
  arr.filter((n) => Number.isInteger(n) && isPrime(n));

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const hcfArray = (arr) => arr.reduce((a, b) => gcd(a, b));

const lcm = (a, b) => (a * b) / gcd(a, b);
const lcmArray = (arr) => arr.reduce((a, b) => lcm(a, b));



async function askGemini(question) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Answer in exactly ONE WORD only.\nQuestion: ${question}`,
  });

  let text = response.text || "NoResponse";


  text = text
    .replace(/[^a-zA-Z]/g, " ")  
    .trim()
    .split(/\s+/)[0];             

  return text;
}


app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: EMAIL,
  });
});

app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;
    const keys = Object.keys(body);

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        error: "Only one key allowed",
      });
    }

    const key = keys[0];
    let result;

    switch (key) {
      case "fibonacci":
        result = fibonacci(body.fibonacci);
        break;

      case "prime":
        result = primesFromArray(body.prime);
        break;

      case "lcm":
        result = lcmArray(body.lcm);
        break;

      case "hcf":
        result = hcfArray(body.hcf);
        break;

      case "AI":
        result = await askGemini(body.AI);
        break;

      default:
        return res.status(400).json({
          is_success: false,
          error: "Invalid key",
        });
    }

    res.status(200).json({
      is_success: true,
      official_email: EMAIL,
      data: result,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      is_success: false,
      error: err.message,
    });
  }
});



const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(` Server running on port ${PORT}`));
