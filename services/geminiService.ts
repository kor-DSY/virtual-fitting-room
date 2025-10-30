import { GoogleGenAI, Modality } from "@google/genai";

if (!process.env.API_KEY) {
  throw new Error("API_KEY 환경 변수가 설정되지 않았습니다.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function performVirtualTryOn(
  personImageBase64: string,
  personMimeType: string,
  topImageBase64: string | null,
  topMimeType: string | null,
  bottomImageBase64: string | null,
  bottomMimeType: string | null
): Promise<string> {
  try {
    const parts: any[] = [
      {
        inlineData: {
          data: personImageBase64,
          mimeType: personMimeType,
        },
      },
    ];

    let promptText = '';

    if (topImageBase64 && topMimeType && bottomImageBase64 && bottomMimeType) {
      // Case 1: Both top and bottom are provided
      parts.push({
        inlineData: { data: topImageBase64, mimeType: topMimeType },
      });
      parts.push({
        inlineData: { data: bottomImageBase64, mimeType: bottomMimeType },
      });
      promptText = `[엄격한 지시] 첫 번째 이미지 속 인물에게 두 번째 이미지의 상의와 세 번째 이미지의 하의를 입혀주세요. 인물의 원래 상의와 하의는 완전히 제거하고 새 옷으로 교체하세요. 새 옷의 디자인(색상, 패턴 등)은 절대로 바꾸지 마세요. 인물의 얼굴, 포즈, 배경은 그대로 유지하세요.`;
    } else if (topImageBase64 && topMimeType) {
      // Case 2: Only top is provided
      parts.push({
        inlineData: { data: topImageBase64, mimeType: topMimeType },
      });
      promptText = `[엄격한 지시] 첫 번째 이미지 속 인물에게 두 번째 이미지의 상의를 입혀주세요. 인물의 원래 상의는 완전히 제거하고 새 상의로 교체하세요. 새 상의의 디자인(색상, 패턴 등)은 절대로 바꾸지 마세요. 인물의 하의, 얼굴, 배경은 그대로 유지하세요.`;
    } else if (bottomImageBase64 && bottomMimeType) {
      // Case 3: Only bottom is provided
      parts.push({
        inlineData: { data: bottomImageBase64, mimeType: bottomMimeType },
      });
      promptText = `[엄격한 지시] 첫 번째 이미지 속 인물에게 두 번째 이미지의 하의를 입혀주세요. 인물의 원래 하의는 완전히 제거하고 새 하의로 교체하세요. 새 하의의 디자인(색상, 패턴 등)은 절대로 바꾸지 마세요. 인물의 상의, 얼굴, 배경은 그대로 유지하세요.`;
    } else {
      throw new Error("가상 피팅을 위해 상의 또는 하의 이미지를 제공해야 합니다.");
    }
    
    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: parts,
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const firstPart = response.candidates?.[0]?.content?.parts?.[0];
    if (firstPart && firstPart.inlineData) {
      return firstPart.inlineData.data;
    } else {
      throw new Error("API 응답에서 이미지 데이터를 찾을 수 없습니다. 다른 이미지를 사용해보세요.");
    }
  } catch (error) {
    console.error("Gemini API 호출 오류:", error);
    throw new Error("이미지 생성에 실패했습니다. 제공된 이미지로는 모델이 요청을 처리하지 못할 수 있습니다.");
  }
}