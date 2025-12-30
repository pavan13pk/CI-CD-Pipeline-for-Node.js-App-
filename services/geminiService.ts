
import { GoogleGenAI, Type } from "@google/genai";
import { PipelineConfig, GeminiResponse } from "../types";

export const optimizePipeline = async (config: PipelineConfig): Promise<GeminiResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = `Analyze this Node.js CI/CD configuration for GitHub Actions and provide optimizations, security tips, and a clear explanation of the flow.
  
  Config:
  - Node Version: ${config.nodeVersion}
  - Registry: ${config.registry}
  - Semantic Versioning: ${config.enableVersioning}
  - Slack Notifications: ${config.enableSlack}
  - Steps Enabled: ${config.steps.filter(s => s.enabled).map(s => s.name).join(', ')}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          optimization: { type: Type.STRING, description: "Specific performance optimizations for the YAML" },
          securityTips: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "List of security best practices for secrets and workflows"
          },
          explanation: { type: Type.STRING, description: "Plain english explanation of why this pipeline is robust" }
        },
        required: ["optimization", "securityTips", "explanation"]
      }
    }
  });

  return JSON.parse(response.text) as GeminiResponse;
};
