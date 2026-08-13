import Anthropic from "@anthropic-ai/sdk";

const SUMMARY_MODEL = "claude-haiku-4-5";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export interface ProjectSummary {
  progress: string;
  difficulty: string;
  nextPlan: string;
}

interface NoteForSummary {
  title: string;
  content: string;
  noteDate: Date;
}

const SUMMARIZE_TOOL_NAME = "record_summary";

function formatNotesForPrompt(notes: NoteForSummary[]): string {
  return notes
    .map(
      (n, i) =>
        `--- 노트 ${i + 1} (${n.noteDate.toISOString().slice(0, 10)}) ---\n제목: ${n.title}\n본문:\n${n.content}`
    )
    .join("\n\n");
}

export async function summarizeProject(
  projectName: string,
  notes: NoteForSummary[]
): Promise<ProjectSummary> {
  const sortedNotes = [...notes].sort(
    (a, b) => a.noteDate.getTime() - b.noteDate.getTime()
  );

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
        content: `다음은 프로젝트 "${projectName}"에 속한 연구노트들입니다. 여러 개의 노트를 종합하여
랩미팅에서 지도교수가 훑어볼 수 있도록 "이번 주 진행 상황", "막힌 부분 / 어려움", "다음 계획" 세 항목으로
간결하게 요약해주세요. 각 노트의 날짜를 참고하여 시간 흐름에 따른 진행 상황을 파악하고, 항목별로 핵심만
종합하여 한국어로 작성해주세요.

${formatNotesForPrompt(sortedNotes)}`,
      },
    ],
  });

  const toolUse = message.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
  );

  if (!toolUse) {
    throw new Error("Claude로부터 요약 결과를 받지 못했습니다.");
  }

  return toolUse.input as ProjectSummary;
}
