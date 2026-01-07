
import { GoogleGenAI } from "@google/genai";
import { Asset } from "../types";

export const getMarketInsight = async (assets: Asset[]): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
    const marketSummary = assets.map(a => `${a.name} (${a.symbol}): $${a.price} (Biến động 24h: ${a.change24h}%)`).join(', ');
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Bạn là một chuyên gia phân tích thị trường tài chính cấp cao. Dựa trên dữ liệu thị trường sau: ${marketSummary}. 
      Hãy đưa ra một bản tóm tắt ngắn gọn (khoảng 3-4 câu) bằng tiếng Việt về tình hình thị trường hiện tại và một lời khuyên chiến lược cho nhà đầu tư mới. 
      Hãy sử dụng tông giọng chuyên nghiệp và khuyến khích.`,
    });

    return response.text || "Không thể lấy dữ liệu phân tích lúc này.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Lỗi khi kết nối với AI. Vui lòng thử lại sau.";
  }
};
