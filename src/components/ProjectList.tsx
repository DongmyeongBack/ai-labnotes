import Link from "next/link";

interface ProjectListItem {
  id: string;
  name: string;
  description: string | null;
  _count: { notes: number };
  summary: { id: string } | null;
}

export default function ProjectList({
  projects,
}: {
  projects: ProjectListItem[];
}) {
  if (projects.length === 0) {
    return <p className="text-gray-500">아직 생성된 프로젝트가 없습니다.</p>;
  }

  return (
    <ul className="flex flex-col divide-y border rounded-md">
      {projects.map((project) => (
        <li key={project.id}>
          <Link
            href={`/projects/${project.id}`}
            className="flex items-center justify-between px-4 py-3 hover:bg-gray-50"
          >
            <div className="flex flex-col">
              <span className="font-medium">{project.name}</span>
              {project.description && (
                <span className="text-sm text-gray-500">
                  {project.description}
                </span>
              )}
              <span className="text-xs text-gray-400">
                노트 {project._count.notes}개
              </span>
            </div>
            {project.summary && (
              <span className="text-xs text-green-700 bg-green-50 px-2 py-1 rounded-full">
                요약 완료
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
