"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Header from "@/components/Header";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface SidebarNote {
  id: string;
  title: string;
  noteDate: Date;
}

interface SidebarProject {
  id: string;
  name: string;
  notes: SidebarNote[];
}

export default function Sidebar({
  projects,
  children,
}: {
  projects: SidebarProject[];
  children: ReactNode;
}) {
  const pathname = usePathname();

  // Sidebar open state is tracked separately per breakpoint: on mobile it
  // overlays the page and defaults closed, on desktop it reserves space in
  // the layout and defaults open.
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(true);

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMobileOpen(false);
  }

  const routeInfo = useMemo(() => {
    const segments = pathname.split("/").filter(Boolean);
    const home: BreadcrumbItem = { label: "프로젝트 목록", href: "/" };

    if (segments[0] === "projects" && segments[1] === "new") {
      return {
        activeProjectId: null as string | null,
        activeNoteId: null as string | null,
        breadcrumbItems: [home, { label: "새 프로젝트" }],
      };
    }

    if (segments[0] === "projects" && segments[1]) {
      const projectId = segments[1];
      const project = projects.find((p) => p.id === projectId);
      const projectLabel = project?.name ?? "프로젝트";

      if (segments[2] === "notes" && segments[3] === "new") {
        return {
          activeProjectId: projectId,
          activeNoteId: null as string | null,
          breadcrumbItems: [
            home,
            { label: projectLabel, href: `/projects/${projectId}` },
            { label: "새 노트" },
          ],
        };
      }

      return {
        activeProjectId: projectId,
        activeNoteId: null as string | null,
        breadcrumbItems: [home, { label: projectLabel }],
      };
    }

    if (segments[0] === "notes" && segments[1]) {
      const noteId = segments[1];
      const note = projects
        .flatMap((p) => p.notes.map((n) => ({ ...n, projectId: p.id })))
        .find((n) => n.id === noteId);
      const project = note
        ? projects.find((p) => p.id === note.projectId)
        : undefined;

      return {
        activeProjectId: note?.projectId ?? null,
        activeNoteId: noteId,
        breadcrumbItems: [
          home,
          ...(project
            ? [{ label: project.name, href: `/projects/${project.id}` }]
            : []),
          { label: note?.title ?? "노트" },
        ],
      };
    }

    return {
      activeProjectId: null as string | null,
      activeNoteId: null as string | null,
      breadcrumbItems: [home],
    };
  }, [pathname, projects]);

  const { activeProjectId, activeNoteId, breadcrumbItems } = routeInfo;

  // Projects the user has explicitly toggled, overriding the default
  // (default: expanded if it's the active project, collapsed otherwise).
  const [overrides, setOverrides] = useState<Map<string, boolean>>(new Map());

  function isProjectExpanded(id: string) {
    return overrides.get(id) ?? id === activeProjectId;
  }

  function toggleProject(id: string) {
    setOverrides((prev) => {
      const next = new Map(prev);
      next.set(id, !isProjectExpanded(id));
      return next;
    });
  }

  function closeSidebar() {
    setMobileOpen(false);
    setDesktopOpen(false);
  }

  function toggleSidebar() {
    setMobileOpen((prev) => !prev);
    setDesktopOpen((prev) => !prev);
  }

  return (
    <>
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/30 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-screen w-72 shrink-0 border-r bg-white z-50 overflow-y-auto transition-transform duration-200 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${desktopOpen ? "lg:translate-x-0" : "lg:-translate-x-full"}`}
      >
        <div className="p-4 border-b flex items-center justify-between">
          <Link href="/" className="font-bold text-lg">
            연구노트
          </Link>
          <button
            onClick={closeSidebar}
            className="text-gray-400 hover:text-gray-700"
            aria-label="사이드바 닫기"
          >
            ✕
          </button>
        </div>

        <div className="p-2">
          <Link
            href="/projects/new"
            className="block text-sm text-center bg-black text-white rounded-md px-3 py-2 mb-2"
          >
            + 새 프로젝트
          </Link>

          {projects.length === 0 && (
            <p className="text-sm text-gray-400 px-2 py-4 text-center">
              아직 프로젝트가 없습니다.
            </p>
          )}

          <ul className="flex flex-col gap-0.5">
            {projects.map((project) => {
              const isExpanded = isProjectExpanded(project.id);
              const isActiveProject = activeProjectId === project.id;
              return (
                <li key={project.id}>
                  <div
                    className={`flex items-center rounded-md ${
                      isActiveProject ? "bg-gray-100" : ""
                    }`}
                  >
                    <button
                      onClick={() => toggleProject(project.id)}
                      className="px-1.5 py-2 text-gray-400 hover:text-gray-700"
                      aria-label={isExpanded ? "접기" : "펼치기"}
                    >
                      <span
                        className={`inline-block transition-transform text-xs ${
                          isExpanded ? "rotate-90" : ""
                        }`}
                      >
                        ▶
                      </span>
                    </button>
                    <Link
                      href={`/projects/${project.id}`}
                      className={`flex-1 py-2 pr-2 text-sm truncate ${
                        isActiveProject ? "font-semibold" : ""
                      } hover:text-black`}
                      title={project.name}
                    >
                      {project.name}
                    </Link>
                  </div>

                  {isExpanded && (
                    <ul className="ml-6 border-l pl-2 flex flex-col gap-0.5 mb-1">
                      {project.notes.length === 0 && (
                        <li className="text-xs text-gray-400 py-1.5">
                          노트 없음
                        </li>
                      )}
                      {project.notes.map((note) => (
                        <li key={note.id}>
                          <Link
                            href={`/notes/${note.id}`}
                            className={`block py-1.5 text-sm truncate ${
                              activeNoteId === note.id
                                ? "text-black font-medium"
                                : "text-gray-500 hover:text-black"
                            }`}
                            title={note.title}
                          >
                            {note.title}
                          </Link>
                        </li>
                      ))}
                      <li>
                        <Link
                          href={`/projects/${project.id}/notes/new`}
                          className="block py-1.5 text-sm text-gray-400 hover:text-black"
                        >
                          + 새 노트
                        </Link>
                      </li>
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </aside>

      <div
        className={`flex flex-col min-h-full transition-[margin] duration-200 ${
          desktopOpen ? "lg:ml-72" : "lg:ml-0"
        }`}
      >
        <Header items={breadcrumbItems} onMenuClick={toggleSidebar} />
        {children}
      </div>
    </>
  );
}
