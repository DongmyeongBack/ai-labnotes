"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";

function todayDateInputValue() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 10);
}

export default function NoteEditor({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [noteDate, setNoteDate] = useState(todayDateInputValue());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    if (!title.trim() || !content.trim()) {
      setError("제목과 본문을 모두 입력해주세요.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, noteDate, projectId }),
      });
      if (!res.ok) throw new Error("저장에 실패했습니다.");
      const note = await res.json();
      router.push(`/notes/${note.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">제목</label>
        <input
          className="border rounded-md px-3 py-2"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="예: 3주차 실험 진행 상황"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">작성일자</label>
        <input
          type="date"
          className="border rounded-md px-3 py-2 w-fit"
          value={noteDate}
          onChange={(e) => setNoteDate(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">본문 (마크다운)</label>
          <textarea
            className="border rounded-md px-3 py-2 h-96 font-mono text-sm"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="## 이번 주 실험 내용&#10;- ..."
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">미리보기</label>
          <div className="border rounded-md px-3 py-2 h-96 overflow-y-auto prose prose-sm max-w-none">
            <ReactMarkdown>{content || "*미리보기가 여기 표시됩니다*"}</ReactMarkdown>
          </div>
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        onClick={handleSave}
        disabled={saving}
        className="self-start bg-black text-white px-4 py-2 rounded-md disabled:opacity-50"
      >
        {saving ? "저장 중..." : "저장"}
      </button>
    </div>
  );
}
