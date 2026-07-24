import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const fallbackTips = [
  "Organize o seu plano de estudo por disciplinas: divida as horas entre Língua Portuguesa, Raciocínio Lógico e a legislação específica do concurso.",
  "Estudo Activo: faça resumos à mão e explique a matéria para si mesmo. Isso aumenta a retenção do conteúdo em até 80%.",
  "Resolva provas anteriores de concursos angolanos (como MININT, MED, AGT) para se habituar ao estilo das perguntas e ao tempo de prova.",
  "Intercale as matérias de direito com exercícios práticos de lógica para manter o cérebro activo e evitar o cansaço mental.",
  "Dormir bem e fazer intervalos (Método Pomodoro: 25 min de foco, 5 min de pausa) é crucial para a fixação da memória de longo prazo.",
  "Estude a Constituição da República de Angola com foco nos Direitos, Liberdades e Garantias Fundamentais; é tema recorrente em quase todos os concursos.",
  "Pratique redação e interpretação de textos em Língua Portuguesa. Muitos candidatos com bom conhecimento técnico falham nas questões de interpretação."
];

export async function GET() {
  // Manter o GET para compatibilidade, mas usar a mesma lógica
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    // Return a random fallback tip gracefully to avoid breaking the application flow.
    const randomTip = fallbackTips[Math.floor(Math.random() * fallbackTips.length)];
    return NextResponse.json({ tip: randomTip, source: "fallback" });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: "Gere uma dica de estudo curta, motivadora e extremamente útil para um candidato preparando-se para um concurso público em Angola (por exemplo, MININT, MED, AGT, MINSA, INSS, etc.). Foque em técnicas de estudo, gestão de tempo, dicas de Língua Portuguesa ou legislação angolana. A dica deve ter no máximo 2 a 3 frases e ser escrita em português de Angola.",
      config: {
        temperature: 0.85,
      }
    });

    const tip = response.text?.trim() || fallbackTips[Math.floor(Math.random() * fallbackTips.length)];
    return NextResponse.json({ tip, source: "gemini" });
  } catch (error) {
    console.error("Error generating study tip from Gemini:", error);
    const randomTip = fallbackTips[Math.floor(Math.random() * fallbackTips.length)];
    return NextResponse.json({ tip: randomTip, source: "fallback-error" });
  }
}

export async function POST(request: Request) {
  try {
    const { apiKey } = await request.json();
    
    // Se o cliente enviar uma chave, usamos essa; caso contrário, usamos a global como fallback
    const useApiKey = apiKey || process.env.GEMINI_API_KEY;

    if (!useApiKey) {
      // Return a random fallback tip gracefully to avoid breaking the application flow.
      const randomTip = fallbackTips[Math.floor(Math.random() * fallbackTips.length)];
      return NextResponse.json({ tip: randomTip, source: "fallback" });
    }

    const ai = new GoogleGenAI({
      apiKey: useApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: "Gere uma dica de estudo curta, motivadora e extremamente útil para um candidato preparando-se para um concurso público em Angola (por exemplo, MININT, MED, AGT, MINSA, INSS, etc.). Foque em técnicas de estudo, gestão de tempo, dicas de Língua Portuguesa ou legislação angolana. A dica deve ter no máximo 2 a 3 frases e ser escrita em português de Angola.",
      config: {
        temperature: 0.85,
      }
    });

    const tip = response.text?.trim() || fallbackTips[Math.floor(Math.random() * fallbackTips.length)];
    return NextResponse.json({ tip, source: apiKey ? "user-gemini" : "gemini" });
  } catch (error) {
    console.error("Error generating study tip from Gemini:", error);
    const randomTip = fallbackTips[Math.floor(Math.random() * fallbackTips.length)];
    return NextResponse.json({ tip: randomTip, source: "fallback-error" });
  }
}