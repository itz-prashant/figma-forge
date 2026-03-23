"use client";

import Input from "@/components/ui/Input";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Project = {
  id: string;
  title: string;
  createdAt: string;
};

export default function DashboardPage() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const router = useRouter();

  const fetchProjects = async () => {
    const res = await fetch("/api/project");
    const data = await res.json();

    if (res.ok) {
      setProjects(data);
    }
  };

  const handleCreate = async () => {
    if (!name) return;

    const res = await fetch("/api/project", {
      method: "POST",
      body: JSON.stringify({ title: name }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error);
      return;
    }

    setProjects((prev) => [...prev, data]);
    setName("");
    setOpen(false);

    await fetchProjects();
  };

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/project");
        const data = await res.json();

        if (res.ok) {
          setProjects(data);
        }
      } catch (err) {
        console.error("Fetch error", err);
      }
    };

    load();
  }, []);

  return (
    <div className="p-6">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Your Projects</h1>

        <button
          onClick={() => setOpen(true)}
          className="border px-4 py-2 text-sm cursor-pointer hover:bg-gray-100 hover:text-black"
        >
          + New Project
        </button>
      </div>

      {/* EMPTY STATE */}
      {projects.length === 0 ? (
        <div className="border rounded-lg p-10 text-center text-gray-500">
          No projects yet 🚀
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {projects.map((p) => (
            <div
              key={p.id}
              onClick={() => router.push(`/project/${p.id}`)}
              className="border p-4 rounded-lg cursor-pointer hover:bg-white hover:text-black"
            >
              <h3 className="font-semibold">{p.title}</h3>
            </div>
          ))}
        </div>
      )}

      {/* TEMP MODAL (basic) */}
      {open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg w-[400px]">
            <h2 className="text-lg font-semibold mb-4 text-black">
              Create Project
            </h2>

            <Input placeholder="Project name" value={name} onChange={setName} />

            <div className="flex  gap-2 mt-4">
              <button
                onClick={() => setOpen(false)}
                className="bg-black text-white px-4 py-2 cursor-pointer"
              >
                Cancel
              </button>

              <button
                onClick={handleCreate}
                className="bg-black text-white px-4 py-2 cursor-pointer"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
