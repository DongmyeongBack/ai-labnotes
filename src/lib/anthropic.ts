import Anthropic from "@anthropic-ai/sdk";

const SUMMARY_MODEL = "claude-haiku-4-5";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export interface NoteSummary {
  progress: string;
  difficulty: string;
  nextPlan: string;
}

const SUMMARIZE_TOOL_NAME = "record_summary";

export async function summarizeNote(
  title: string,
  content: string
): Promise<NoteSummary> {
  const message = await anthropic.messages.create({
    model: SUMMARY_MODEL,
    max_tokens: 1024,
    tools: [
      {
        name: SUMMARIZE_TOOL_NAME,
        description: "연구노트 요약 결과를 기록합니다.",
        input_schema: {
          type: "object",
          properties: {
            progress: { type: "string", description: "이번 주 진행 상황 요약" },
            difficulty: { type: "string", description: "막힌 부분 / 어려움 요약" },
            nextPlan: { type: "string", description: "다음 계획 요약" },
          },
          required: ["progress", "difficulty", "nextPlan"],
        },
      },
    ],
    tool_choice: { type: "tool", name: SUMMARIZE_TOOL_NAME },
    messages: [
      {
        role: "user",
        content: `다음은 연구실 학생이 작성한 연구노트입니다. 랩미팅에서 지도교수가 훑어볼 수 있도록
"이번 주 진행 상황", "막힌 부분 / 어려움", "다음 계획" 세 항목으로 간결하게 요약해주세요.
각 항목은 한국어로, 핵심만 간단히 작성해주세요.

제목: ${title}

본문:
${content}`,
      },
    ],
  });

  const toolUse = message.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
  );

  if (!toolUse) {
    throw new Error("Claude로부터 요약 결과를 받지 못했습니다.");
  }

  return toolUse.input as NoteSummary;
}
