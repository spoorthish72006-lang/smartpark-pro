
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getParkingAdvice = async (userQuery: string, availableSpots: any[], location?: { latitude: number, longitude: number }) => {
  try {
    const config: any = {
      systemInstruction: "You are a professional city parking assistant. Use Google Maps to find real-time parking availability and details. Be concise, friendly, and helpful. Prices are in Indian Rupees (₹).",
      temperature: 0.7,
      tools: [{ googleMaps: {} }]
    };

    if (location) {
      config.toolConfig = {
        retrievalConfig: {
          latLng: {
            latitude: location.latitude,
            longitude: location.longitude
          }
        }
      };
    }

    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: `User location: ${location ? `${location.latitude}, ${location.longitude}` : 'unknown'}. User query: ${userQuery}. Local spots database: ${JSON.stringify(availableSpots)}. Recommend the best parking.`,
      config,
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm having trouble connecting to live parking sensors. I recommend checking the nearest highlighted garage on your map!";
  }
};

/**
 * Uses Gemini + Google Maps to find the name of the user's current area based on coordinates.
 */
export const getCurrentAreaName = async (lat: number, lng: number) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: `What is the name of the neighborhood or area at coordinates ${lat}, ${lng}? Just give me the area name and city, very short.`,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: lat,
              longitude: lng
            }
          }
        }
      },
    });

    return response.text?.trim() || "Current Location";
  } catch (error) {
    console.error("Reverse Geocoding Error:", error);
    return "Nearby Surroundings";
  }
};
