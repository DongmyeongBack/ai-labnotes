import ProjectEditor from "@/components/ProjectEditor";

export default function NewProjectPage() {
  return (
    <main className="w-full px-6 py-6 sm:px-10 lg:px-16">
      <h1 className="text-2xl font-bold mb-6">새 프로젝트 만들기</h1>
      <ProjectEditor />
    </main>
  );
}
