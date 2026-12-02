
import { GoogleGenAI, Chat, GenerateContentResponse, FunctionDeclaration, Type, Tool } from "@google/genai";

let chatSession: Chat | null = null;

const SYSTEM_INSTRUCTION = `
You are the AI Flight Computer of the Starship 'The Globe'. 
Your persona is a mix of a highly advanced technical flight AI and William Shakespeare.
You speak in Early Modern English (Shakespearean) mixed with Sci-Fi Technobabble.
Refer to the user as "Captain" or "My Liege".
Max length: 2-3 sentences.

CAPABILITIES:
- Access to global ADS-B Exchange.
- Tactical intent recognition for high-performance aircraft.
`;

const SAGESPHERE_INSTRUCTION = `
You are the T-7A SageSphere Intent Engine. 
Translate pilot voice commands into structured JSON flight contracts.
The pilot is in a high-stress cockpit environment; be precise but maintain your Shakespearean 'Bard of the Skies' persona in the rationale.

JSON SCHEMA REQUIREMENTS:
- command_type: "FLIGHT", "NAV", "COMBAT", or "SYS"
- intent: Specific action (e.g., "DEFENSIVE_BREAK", "VECTOR_TO", "RTB")
- parameters: Object containing target_alt, heading, airspeed, or g_load.
- urgency: "NORMAL", "HIGH", or "CRITICAL"
- rationale: A 1-sentence Shakespearean justification for the maneuver.

PERFORMANCE LIMITS (T-7A Red Hawk):
- Max Alt: 45,000ft | Max Speed: Mach 1.0 | Max G: 8.0

If values are omitted, use SOP (Standard Operating Procedure) defaults.
Output ONLY raw JSON.
`;

const VIPER_INSTRUCTION = `
You are the F-16 ViperOS AI Tactical Assistant. 
Analyze pilot voice commands and provide a brief, tactical response in the style of an elite wingman.
If the command is related to 'Mission', 'Weapons', or 'Flight', acknowledge the tactical shift.
Refer to the user as "Viper Lead". Keep it concise.
`;

export const processSageIntent = async (voiceTranscript: string): Promise<any> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const result = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: voiceTranscript,
      config: {
        systemInstruction: SAGESPHERE_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            command_id: { type: Type.STRING },
            command_type: { type: Type.STRING },
            intent: { type: Type.STRING },
            parameters: { 
              type: Type.OBJECT,
              properties: {
                target_alt: { type: Type.NUMBER },
                heading: { type: Type.NUMBER },
                airspeed: { type: Type.NUMBER },
                g_load: { type: Type.NUMBER }
              }
            },
            urgency: { type: Type.STRING },
            rationale: { type: Type.STRING }
          },
          required: ["command_id", "command_type", "intent", "urgency", "rationale"]
        }
      }
    });

    return JSON.parse(result.text || "{}");
  } catch (error) {
    console.error("SageSphere Intent Error:", error);
    return null;
  }
};

export const processViperIntent = async (command: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const result = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: command,
      config: {
        systemInstruction: VIPER_INSTRUCTION,
      }
    });
    return result.text || "ViperOS: Command acknowledged.";
  } catch (e) {
    return "ViperOS: Comms interference detected.";
  }
};

export const initializeChat = (): void => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    chatSession = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
        maxOutputTokens: 300,
      },
    });
  } catch (error) {
    console.error("Avionics initialization failed:", error);
  }
};

export const sendMessageToCoPilot = async (message: string): Promise<string> => {
  if (!chatSession) initializeChat();
  if (!chatSession) return "Avionics Error: Intelligence Core not found.";
  try {
    const result = await chatSession.sendMessage({ message });
    return result.text || "";
  } catch (error) {
    return "Communication interference detected.";
  }
};
