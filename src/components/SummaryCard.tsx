"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Summary {
  progress: string;
  difficulty: string;
  nextPlan: string;
  createdAt: string | Date;
}

export default function SummaryCard({
  projectId,
  summary,
  isStale,
}: {
  projectId: string;
  summary: Summary | null;
  isStale: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSummarize() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${projectId}/summarize`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("요약 생성에 실패했습니다.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "요약 생성에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border rounded-md p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">AI 요약</h2>
        <button
          onClick={handleSummarize}
          disabled={loading}
          className="text-sm border rounded-md px-3 py-1.5 disabled:opacity-50"
        >
          {loading
            ? "요약 생성 중..."
            : summary
            ? "다시 요약하기"
            : "AI 요약 생성"}
        </button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {isStale && summary && (
        <p className="text-xs text-amber-600">
          노트가 수정된 이후로 요약이 갱신되지 않았습니다.
        </p>
      )}

      {summary ? (
        <div className="flex flex-col gap-3 text-sm">
          <div>
            <h3 className="font-medium text-gray-700">이번 주 진행 상황</h3>
            <p className="whitespace-pre-wrap">{summary.progress}</p>
          </div>
          <div>
            <h3 className="font-medium text-gray-700">막힌 부분 / 어려움</h3>
            <p className="whitespace-pre-wrap">{summary.difficulty}</p>
          </div>
          <div>
            <h3 className="font-medium text-gray-700">다음 계획</h3>
            <p className="whitespace-pre-wrap">{summary.nextPlan}</p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-gray-500">
          아직 요약이 없습니다. 위 버튼을 눌러 생성해보세요.
        </p>
      )}
    </div>
  );
}
