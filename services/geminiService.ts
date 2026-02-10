
import { GoogleGenAI, Type } from "@google/genai";

// Always initialize with process.env.API_KEY directly
export const getAIDiagnosis = async (complaint: string, vehicleInfo: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Bir kıdemli oto tamir ustası ve teknik danışman gibi davran. 
    Müşterinin şikayeti: "${complaint}". 
    Araç bilgisi: "${vehicleInfo}". 
    
    Lütfen bu verilere dayanarak teknik bir analiz yap. Analizin şunları içermeli:
    1. Olası arıza senaryoları (Her biri için kontrol noktaları ve tahmini tamir süresiyle birlikte).
    2. Değişmesi muhtemel yedek parçalar.
    3. Ustaya özel teknik tavsiyeler.
    
    Yanıtı sadece Türkçe ve profesyonel bir dille ver.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          possibleFaults: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: "Arızanın kısa adı" },
                description: { type: Type.STRING, description: "Arızanın teknik açıklaması" },
                checkPoints: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING },
                  description: "Ustanın bu arızayı doğrulamak için bakması gereken noktalar"
                },
                estimatedDuration: { type: Type.STRING, description: "Tahmini onarım süresi (örn: 2-3 saat)" }
              },
              required: ["title", "description", "checkPoints", "estimatedDuration"]
            }
          },
          suggestedParts: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Değişmesi muhtemel parçalar"
          },
          mechanicAdvice: {
            type: Type.STRING,
            description: "Ustaya özel teknik tavsiye ve kritik uyarılar"
          }
        },
        required: ["possibleFaults", "suggestedParts", "mechanicAdvice"]
      }
    }
  });

  // Use .text property directly
  const text = response.text;
  return JSON.parse(text || '{}');
};
