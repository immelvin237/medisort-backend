import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Increase request size limits to support raw image uploads
app.use(express.json({ limit: "15mb" }));

// Lazy initializer for GoogleGenAI to ensure the application starts up smoothly
let aiClient: GoogleGenAI | null = null;
const getAIClient = (): GoogleGenAI => {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY environment variable is not configured. Please set it in the Settings secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
};

// API route to perform medical waste image classification
app.post("/api/classify", async (req, res) => {
  try {
    const { image, lang } = req.body;
    if (!image) {
      return res.status(400).json({ error: "Missing image in request body." });
    }

    // Extract mime type and payload data from base64 string
    const matches = image.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
    let mimeType = "image/jpeg";
    let base64Data = image;

    if (matches && matches.length === 3) {
      mimeType = matches[1];
      base64Data = matches[2];
    }

    const ai = getAIClient();

    // Specific training alignment prompt to target waste category compliance and solid identification
    const isFrench = lang === "fr";
    const promptText = `Analyze the provided image of medical, clinical, pharmaceutical, chemical, or household waste. Identify the item and classify it into one of these six official sorting categories:
1. 'sharps' (e.g., needles, syringes with needles, scalpels, lancets, lancet caps, broken glass vials)
2. 'infectious' (e.g., used dressings, blood bandages, masks, plastic medical gloves, disposable gowns, petri dishes, contaminated cotton swabs)
3. 'pathological' (e.g., human tissues, organs, body fluids, surgical waste products)
4. 'pharmaceutical' (e.g., expired medicines, discarded vaccines, vaccine vials, ampoules, therapeutic raw drugs)
5. 'chemical' (e.g., laboratory reagents, disinfectant liquids, sterilizing chemicals, heavy-metal containers, photographic liquid outputs)
6. 'general' (e.g., household trash, clean paper, cardboards, food wrapper wrappers, clean water bottles, plastic soft packaging)

${isFrench ? "CRITICAL: The user has selected FRENCH. Therefore, you MUST write the output fields ('objectName', 'analysis', 'recommendations', 'handlingNotes') ENTIRELY IN FRENCH. Ensure correct medical terms and professional tone." : "Output all fields in English."}

Ensure your safety recommendations are strict, practical, and highly aligned with the World Health Organization (WHO) and Cameroon MINSANTE national healthcare waste management codes.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Data,
          },
        },
        {
          text: promptText,
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            objectName: {
              type: Type.STRING,
              description: isFrench 
                ? "Le nom identifié de l'objet en Français (ex: 'Seringue usagée avec aiguille', 'Masque chirurgical', 'Flacon en verre de vaccin')."
                : "The identified name of the object in English (e.g., 'Syringe with needle', 'Medical mask', 'Sterile packaging').",
            },
            category: {
              type: Type.STRING,
              description: "Must be exactly one of: 'sharps', 'infectious', 'pathological', 'pharmaceutical', 'chemical', 'general'.",
            },
            confidence: {
              type: Type.NUMBER,
              description: "Confidence level of classification between 0.0 and 1.0.",
            },
            analysis: {
              type: Type.STRING,
              description: isFrench
                ? "Brève argumentation clinique/sanitaire du tri en Français."
                : "Brief clinical/waste-code reasoning for selecting this category.",
            },
            riskLevel: {
              type: Type.STRING,
              description: "Risk assessment level of this waste item. Must be: 'Low', 'Medium', 'High', or 'Severe'.",
            },
            colorCode: {
              type: Type.STRING,
              description: "The official container color. MUST correspond to: 'Yellow' for sharps & infectious, 'Red' for pathological, 'Brown' for pharmaceutical, 'Orange' for chemical, and 'Black' or 'Blue' for general waste.",
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: isFrench
                ? "Exactement 3 étapes opérationnelles ordonnées en Français pour ce déchet : tri/confinement, transport sécurisé, méthode d'élimination thermique ou chimique."
                : "Exactly 3 distinct sequential operational directives for this waste: segregation, storage/transport, and final treatment method.",
            },
            handlingNotes: {
              type: Type.STRING,
              description: isFrench
                ? "Consigne cruciale de sécurité ou alerte de manipulation pour soignants en Français (ex: 'Porter des gants anticoupure industriels épais')."
                : "Crucial personal protection alarm or precautions (e.g., 'Wear heavy-duty puncture-resistant gloves').",
            }
          },
          required: ["objectName", "category", "confidence", "analysis", "riskLevel", "colorCode", "recommendations", "handlingNotes"]
        },
        systemInstruction: "You are the MediSort CM intelligence engine, a virtual expert in hospital sanitation, hygiene, and medical waste triage operating within the Cameroon health workspace.",
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("Unable to read result from classification engine.");
    }

    const result = JSON.parse(text.trim());
    res.json(result);
  } catch (error: any) {
    console.error("Classification failure:", error);
    res.status(500).json({ error: error.message || "An error occurred during image classification." });
  }
});

// Configure Vite middleware or static serving
async function initializeServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Joined Vite development middleware.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static client assets from dist directory.");
  }

  app.listen(Number(PORT), "0.0.0.0", () => {
    console.log(`MediSort CM Full-Stack host running on http://localhost:${PORT}`);
  });
}

initializeServer();
