import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy initialize Gemini AI client
let aiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is not defined in user secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
  }
  return aiClient;
}

// AI Analysis Endpoint for Personal Injury Claims evaluation
app.post("/api/gemini/analyze", async (req, res) => {
  try {
    const { caseDetails } = req.body;
    if (!caseDetails) {
      res.status(400).json({ error: "Missing case details for evaluation." });
      return;
    }

    const ai = getGemini();
    const prompt = `
      You are an expert personal injury attorney consultant. Analyze the following automobile accident claim and generate case strategies, liability splits, medical special validations, realistic settlement bounds, leverage points, and draft a high-impact, professional legal Demand Letter to the defendant's insurance adjuster.
      
      CASE PARTICULARS:
      - Client: ${caseDetails.clientName} (Age: ${caseDetails.clientAge})
      - Date of Crash: ${caseDetails.accidentDate}
      - Collision Type: ${caseDetails.accidentType}
      - Fact Summary: ${caseDetails.accidentDescription}
      - Client Speed: ${caseDetails.impactSpeedClient} mph | Defendant Speed: ${caseDetails.impactSpeedDefendant} mph
      - Vehicles Involved: Client: ${caseDetails.vehicleClient} | Defendant: ${caseDetails.vehicleDefendant}
      - Policy Limits: Defendant Carrier: ${caseDetails.insuranceDefendant} (Policy Limit: $${caseDetails.policyLimitDefendant.toLocaleString()}) | Client UIM Carrier: ${caseDetails.insuranceClient} (Limit: $${caseDetails.policyLimitClient.toLocaleString()})
      - Medical Treatment Providers & Cost:
        ${caseDetails.medicalProviders.map((m: any) => `- ${m.providerName} (${m.serviceType}): Billed $${m.totalBilled.toLocaleString()}`).join("\n")}
      - Adjuster Assigned: ${caseDetails.adjusterName} (${caseDetails.insuranceDefendant})
      - Citations Issued: ${caseDetails.citationIssued}
      - Liability split: Defendant responsibility is estimated at ${caseDetails.liabilitySplit}% by practitioner.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a senior elite personal injury lawyer specializing in litigation assessment, mechanical auto-accident forensics, and high-stakes policy insurance negotiations.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            liabilityAssessment: {
              type: Type.STRING,
              description: "Rigorous diagnostic of comparative fault, police citation impact, point of impact mechanics, and client exposure."
            },
            injuryAnalysis: {
              type: Type.STRING,
              description: "A medical-legal explanation that establishes the direct correlation between the crash physics (g-force, steering wheel impact) and actual clinical diagnoses. Focus on herniations, whiplash, concussion, or traumatic tissue."
            },
            settlementRange: {
              type: Type.OBJECT,
              properties: {
                low: { type: Type.NUMBER, description: "Conservative settlement range." },
                medium: { type: Type.NUMBER, description: "Expected mid-point including custom multiplier for general damages." },
                high: { type: Type.NUMBER, description: "Aggressive valuation maximum limit based on policy and jury verdicts." }
              },
              required: ["low", "medium", "high"]
            },
            demandLetter: {
              type: Type.STRING,
              description: "A complete, beautifully formatted, heavy-hitting Policy Demand Letter to the insurance adjuster. Write it with formal headers, claim number placeholders, accident reconstruction arguments, itemized special damages, pain and suffering paragraphs, and a strict 30-day response window under threat of bad-faith litigation."
            },
            statuteOfLimitationsWarning: {
              type: Type.STRING,
              description: "Important legal timers, jurisdiction watch outs, and defense strategies to anticipate."
            },
            leveragePoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Negotiating keys (e.g. commercial vehicle status, cell phone logs, severe property damage imagery, witness testimonials)."
            }
          },
          required: ["liabilityAssessment", "injuryAnalysis", "settlementRange", "demandLetter", "statuteOfLimitationsWarning", "leveragePoints"]
        }
      }
    });

    if (!response.text) {
      throw new Error("No text response returned by Gemini model.");
    }

    const payload = JSON.parse(response.text.trim());
    res.json(payload);
  } catch (error: any) {
    console.error("Gemini analysis failed:", error);
    res.status(500).json({ error: error?.message || "Internal server error conducting AI case review." });
  }
});

// Configure Vite middleware or static serving
async function configureServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

configureServer();
