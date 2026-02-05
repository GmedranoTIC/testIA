
import { GoogleGenAI, Type } from "@google/genai";
import { H5PContent } from "../types";

export const generateHtmlFromH5P = async (content: H5PContent): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const systemInstruction = `
    You are a world-class Frontend Engineer and Instructional Designer.
    Your task is to convert H5P content data (JSON) into a standalone, single-file, highly-accessible, and responsive React component using Tailwind CSS.
    
    The output must be a valid React functional component (TypeScript) that implements the interactivity described in the H5P JSON.
    
    Guidelines:
    1. Use Tailwind CSS for all styling.
    2. Maintain the same logic as the original H5P (e.g., scoring, feedback, branching).
    3. Ensure accessibility (ARIA labels, keyboard navigation).
    4. If there are media assets mentioned in the JSON (like images/videos), assume they are provided in a 'media' mapping object passed as a prop.
    5. The component should look modern, clean, and professional.
    6. Return ONLY the code for the component.
    7. Include a "Scoring" mechanism if applicable to the content type.
  `;

  const prompt = `
    H5P Library: ${content.metadata.mainLibrary}
    H5P Title: ${content.metadata.title}
    H5P Data JSON: ${JSON.stringify(content.contentData, null, 2)}
    
    Please generate the React component. Use 'props.media' to access any asset paths found in the JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.2, // Lower temperature for more accurate code structure
      }
    });

    return response.text || '// Failed to generate code';
  } catch (error) {
    console.error('Gemini Error:', error);
    throw new Error('Failed to generate conversion via AI.');
  }
};
