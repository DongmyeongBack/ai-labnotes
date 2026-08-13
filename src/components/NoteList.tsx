import Link from "next/link";

interface NoteListItem {
  id: string;
  title: string;
  noteDate: Date;
}

export default function NoteList({ notes }: { notes: NoteListItem[] }) {
  if (notes.length === 0) {
    return <p className="text-gray-500">아직 작성된 노트가 없습니다.</p>;
  }

  return (
    <ul className="flex flex-col divide-y border rounded-md">
      {notes.map((note) => (
        <li key={note.id}>
          <Link
            href={`/notes/${note.id}`}
            className="flex items-center justify-between px-4 py-3 hover:bg-gray-50"
          >
            <div className="flex flex-col">
              <span className="font-medium">{note.title}</span>
              <span className="text-sm text-gray-500">
                {new Date(note.noteDate).toLocaleDateString("ko-KR")}
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
