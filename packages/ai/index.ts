import { createWorker } from 'tesseract.js';
import { GoogleGenerativeAI } from '@google/generative-ai';

export class AIService {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor(apiKey: string) {
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  }

  async performOCR(imagePath: string | Buffer): Promise<string> {
    const worker = await createWorker();
    await worker.loadLanguage('eng');
    await worker.initialize('eng');
    const { data: { text } } = await worker.recognize(imagePath);
    await worker.terminate();
    return text;
  }

  async parseExpense(text: string, existingCategories: string[] = [], retryCount = 0): Promise<any> {
    const categoriesPrompt = existingCategories.length > 0 
      ? `Choose from these existing categories if they match: [${existingCategories.join(', ')}]. If none match well, create a new appropriate one.`
      : "Create an appropriate category name (e.g., Food, Transport, Shopping).";

    const currentDate = new Date().toISOString().split('T')[0];
    const dayOfWeek = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(new Date());

    const prompt = `
      Context: Today is ${dayOfWeek}, ${currentDate}.
      
      Extract transaction information from the following text and return a JSON object with this structure:
      {
        "subtotal": number,
        "gst": number,
        "rawTotal": number,
        "category": string,
        "date": string,
        "type": "income" | "expense",
        "paymentMethod": string,
        "description": string,
        "items": [
          { "name": string, "quantity": number, "price": number, "category": string }
        ]
      }
      
      STRICT RULES:
      1. Item Prices: Capture the EXACT decimal value (e.g., 32.99, not 33).
      2. Quantity: Ensure the count is accurate.
      3. rawTotal: This is the total EXACTLY as printed on the bill or mentioned.
      4. gst: Extract any GST/Tax amount specifically mentioned. If not found, use 0.
      5. subtotal: The sum of items before tax.
      6. ${categoriesPrompt}
      7. If text is a receipt, type is "expense".
      8. Date: Use YYYY-MM-DD format. If the text mentions relative dates like "yesterday", "last Friday", or just a day, calculate the date relative to ${currentDate}.
      9. items: MUST ALWAYS be an array. If no specific items are mentioned, create a single item with the total price or return an empty array [].
      10. RETURN ONLY RAW JSON.
      
      Text: "${text}"
    `;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const textResult = response.text();
      
      const startIndex = textResult.indexOf('{');
      const endIndex = textResult.lastIndexOf('}');
      
      if (startIndex !== -1 && endIndex !== -1) {
        const jsonString = textResult.substring(startIndex, endIndex + 1);
        return JSON.parse(jsonString);
      }
      throw new Error('Failed to find JSON in LLM response');
    } catch (error: any) {
      if (retryCount < 2 && (error.message.includes('503') || error.message.includes('Unavailable'))) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        return this.parseExpense(text, existingCategories, retryCount + 1);
      }
      throw error;
    }
  }
}
