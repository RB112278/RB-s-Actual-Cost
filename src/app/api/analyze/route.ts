import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || "" 
});

export async function POST(req: NextRequest) {
  try {
    // Check if API key is configured
    if (!process.env.OPENAI_API_KEY) {
      console.error("OpenAI API key not configured");
      return NextResponse.json({ error: "OpenAI API key not configured" }, { status: 500 });
    }

    const { imageBase64 } = await req.json();
    
    if (!imageBase64) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    const response = await client.chat.completions.create({
      model: "gpt-4o",  // Using latest GPT-4o model with vision capabilities
      temperature: 0.2,
      max_tokens: 1000,
      messages: [
        {
          role: "system",
          content: `You are RB's Actual Cost analyzer, an expert at analyzing products and estimating their actual manufacturing costs.

Analyze the product in the image and provide a detailed cost breakdown. Return a JSON object with:

{
  "productName": "Specific product name",
  "category": "Product category",
  "estimatedBOM": {
    "lowUSD": number (minimum BOM cost),
    "highUSD": number (maximum BOM cost)
  },
  "marketPrice": {
    "lowUSD": number (typical retail low),
    "highUSD": number (typical retail high)
  },
  "materials": ["list", "of", "main", "materials", "and", "components"],
  "methodology": "Brief explanation of how you estimated the BOM cost",
  "confidence": "High/Medium/Low based on product visibility and data availability"
}

Important guidelines:
- BOM (Bill of Materials) = Raw materials and components cost ONLY
- Exclude: labor, assembly, shipping, marketing, R&D, packaging, retail markup
- Include: plastic, metal, electronics, fabric, glass, batteries, displays, chips
- Be realistic based on bulk manufacturing costs
- Consider economies of scale for mass production
- If unsure about exact product, provide reasonable range based on similar items`
        },
        {
          role: "user",
          content: [
            { type: "text", text: "Analyze this product and estimate its true BOM cost:" },
            { type: "image_url", image_url: { url: imageBase64 } }
          ]
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0]?.message?.content || "{}");
    
    // Ensure all required fields exist with defaults
    const sanitizedResult = {
      productName: result.productName || "Unknown Product",
      category: result.category || "General",
      estimatedBOM: {
        lowUSD: result.estimatedBOM?.lowUSD || 0,
        highUSD: result.estimatedBOM?.highUSD || 0
      },
      marketPrice: {
        lowUSD: result.marketPrice?.lowUSD || 0,
        highUSD: result.marketPrice?.highUSD || 0
      },
      materials: result.materials || [],
      methodology: result.methodology || "Estimation based on similar products",
      confidence: result.confidence || "Medium"
    };
    
    return NextResponse.json(sanitizedResult);
    
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ error: "Analysis failed" }, { status: 500 });
  }
}