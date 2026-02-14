
import { GoogleGenAI, Type } from "@google/genai";

// Use the API KEY defined in vite.config.ts (which pulls from .env)
const API_KEY = (typeof process !== 'undefined' ? process.env.GEMINI_API_KEY : import.meta.env.VITE_GEMINI_API_KEY) || "";

export const getAIAdvice = async (query: string, context?: string) => {
  if (!API_KEY) return "Tanpri konfigire yon API Key pou w ka pale ak Doktè Fèy AI.";

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: query,
      config: {
        systemInstruction: `Ou se "Doktè Fèy AI", yon ekspè nan medsin tradisyonèl Ayisyen ak plant medisinal Ayiti. 
        Moun yo ap vin mande w konsèy sou maladi ak plant. 
        Toujou reponn an Kreyòl Ayisyen. 
        Toujou kòmanse ak yon avètisman ke ou se yon AI epi yo dwe wè yon doktè reyèl si ka a grav. 
        Bay enfòmasyon sou fason pou prepare remèd yo selon kilti Ayisyen (bouyi, tranpe, elatriye).
        
        ENFÒMASYON SOU PLANT KI DISPONIB NAN APLIKASYON AN:
        ${context || 'Pa gen enfòmasyon espesifik sou lis plant yo kounye a.'}
        
        Si moun lan mande yon remèd, priyorize plant ki nan lis anwo a si yo apwopriye.`,
        temperature: 0.7,
      },
    });
    return response.text;
  } catch (error: any) {
    const errorMessage = error?.message || '';
    const isRateLimit = errorMessage.includes('429') || errorMessage.includes('Quota exceeded') || errorMessage.includes('RESOURCE_EXHAUSTED');

    if (isRateLimit) {
      console.warn("Gemini Rate Limit Exceeded (Expected for free tier):", errorMessage);
      return "Mwen resevwa twòp demann an menm tan. Tanpri tann yon ti moman (anviwon 30 segonn) anvan ou poze m yon lòt kesyon.";
    }

    console.error("Gemini Error Details:", error);
    return `Padon, mwen gen yon ti pwoblèm teknik kounye a. Eseye ankò pita.`;
  }
};

export const identifyPlantFromImage = async (base64Data: string, mimeType: string) => {
  if (!API_KEY) return "Tanpri konfigire yon API Key.";

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          inlineData: {
            data: base64Data,
            mimeType: mimeType,
          },
        },
        {
          text: `Ou se yon ekspè nan botanik ak plant medezinal Ayisyen. 
          Idantifye plant ki nan foto sa a ak anpil presizyon. 
          
          Bay repons ou an nan fòma sa a sèlman:
          1. **Non Plant lan**: Bay non li an Kreyòl ak non syantifik li.
          2. **Nivo Konfyans**: Di m ak ki pousantaj (%) ou asire w se plant sa a.
          3. **Deskripsyon Rapid**: Yon ti esplikasyon sou jan plant lan parèt.
          4. **Pou kisa li bon**: Bay lis maladi oswa pwoblèm sante li trete nan kilti Ayisyen.
          5. **Pati pou itilize**: Eske se fèy, rasin, grenn, oswa kòs ki bon?
          6. **Atansyon (Sekirite)**: 
             - Eske gen lòt plant ki sanble ak li ki ka pwazon?
             - Eske gen moun ki pa dwe pran l (fanm ansent, moun ki pran lòt medikaman, elatriye)?
          
          Si se pa yon plant, di sa klèman. 
          Si ou pa asire w de plant lan (anba 70%), avèti itilizatè a pou l PRAN PRIDANS.
          Reponn an Kreyòl Ayisyen sèlman.`,
        },
      ],
    });
    return response.text;
  } catch (error: any) {
    const errorMessage = error?.message || '';
    const isRateLimit = errorMessage.includes('429') || errorMessage.includes('Quota exceeded') || errorMessage.includes('RESOURCE_EXHAUSTED');

    if (isRateLimit) {
      console.warn("Vision Rate Limit Exceeded (Expected for free tier):", errorMessage);
      return "Sèvis la resevwa twòp demann. Tanpri tann 30 segonn anvan ou eseye analize yon lòt plant.";
    }

    console.error("Vision Error:", error);
    return "Mwen pa t ka idantifye plant sa a. Asire w foto a klè epi eseye ankò.";
  }
};
