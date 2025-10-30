
import { GoogleGenAI, Modality } from "@google/genai";

if (!process.env.API_KEY) {
  throw new Error("API_KEY 환경 변수가 설정되지 않았습니다.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function performVirtualTryOn(
  personImageBase64: string,
  personMimeType: string,
  clothingImageBase64: string,
  clothingMimeType: string
): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: personImageBase64,
              mimeType: personMimeType,
            },
          },
          {
            inlineData: {
                data: clothingImageBase64,
                mimeType: clothingMimeType,
            }
          },
          {
            text: '첫 번째 이미지는 인물을, 두 번째 이미지는 의류를 포함하고 있습니다. 첫 번째 이미지의 인물이 두 번째 이미지의 의류를 입고 있는 새롭고 사실적인 이미지를 생성해 주세요. 원본 사진의 인물 포즈, 체형, 배경을 유지해 주세요. 의류가 인물에게 자연스럽고 사실적으로 맞도록 해주세요.',
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const firstPart = response.candidates?.[0]?.content?.parts?.[0];
    if (firstPart && firstPart.inlineData) {
      return firstPart.inlineData.data;
    } else {
      throw new Error("API 응답에서 이미지 데이터를 찾을 수 없습니다.");
    }
  } catch (error) {
    console.error("Gemini API 호출 오류:", error);
    throw new Error("이미지 생성에 실패했습니다. 제공된 이미지로는 모델이 요청을 처리하지 못할 수 있습니다.");
  }
}
