"use client";

import Button from "@/components/ui/Button";
import { useEffect, useState } from "react";

type Props = {
  projectId: string;
};

type PageType = {
  id: string;
  figmaUrl: string;
  pageName?: string;
  prompt?: string;
};

const ProjectPage = ({ projectId }: Props) => {
  const [pages, setPages] = useState<PageType[]>([]);
  const [figmaUrl, setFigmaUrl] = useState("");
  const [pageName, setPageName] = useState("");
  const [prompt, setPrompt] = useState("");
  const [selectedPage, setSelectedPage] = useState<PageType | null>(null);

  // ✅ reusable fetch
  const fetchPages = async () => {
    const res = await fetch(`/api/page?projectId=${projectId}`);
    const data = await res.json();

    if (res.ok) {
      setPages(data);
    }
  };

  // ✅ initial load
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/api/page?projectId=${projectId}`);
        const data = await res.json();

        if (res.ok) {
          setPages(data);
        }
      } catch (err) {
        console.error("Fetch error", err);
      }
    };

    load();
  }, [projectId]);

  // 🔥 ADD PAGE
  const handleAdd = async () => {
    if (!figmaUrl) return alert("URL required");

    const res = await fetch("/api/page", {
      method: "POST",
      body: JSON.stringify({
        projectId,
        figmaUrl,
        pageName,
        prompt,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error);
      return;
    }

    // reset inputs
    setFigmaUrl("");
    setPageName("");
    setPrompt("");

    // 🔥 IMPORTANT FIX (UI instantly update)
    await fetchPages();

    setSelectedPage(data);
  };

  return (
    <div className="h-full flex">
      {/* LEFT PANEL */}
      <div className="w-[30%] border-r p-4 flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Add URL</h2>

        {/* URL input */}
        <input
          placeholder="Figma URL"
          value={figmaUrl}
          onChange={(e) => setFigmaUrl(e.target.value)}
          className="border p-2 rounded-md text-sm"
        />

        {/* Page name */}
        <input
          placeholder="Page Name (optional)"
          value={pageName}
          onChange={(e) => setPageName(e.target.value)}
          className="border p-2 rounded-md text-sm"
        />

        {/* Prompt */}
        <textarea
          placeholder="Describe UI (optional)"
          className="border p-2 rounded-md text-sm h-24"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />

        {/* Button */}
        <Button onClick={handleAdd}>Create Page</Button>

        {/* LIST */}
        <div className="border-t pt-4 flex-1 overflow-y-auto">
          <p className="text-sm text-gray-500 mb-2">Added pages</p>

          <div className="flex flex-col gap-2">
            {pages.map((p) => (
              <div
                key={p.id}
                onClick={() => setSelectedPage(p)} // click select
                className={`border p-2 rounded-md text-xs cursor-pointer ${
                  selectedPage?.id === p.id ? "bg-neutral-600 text-white" : ""
                }`}
              >
                {p.pageName && (
                  <p className="text-white">Page: {p.pageName}</p>
                )}

                <p className="truncate">{p.figmaUrl}</p>

                {/* {p.prompt && (
                  <p className="text-gray-400 line-clamp-2">
                    {p.prompt}
                  </p>
                )} */}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="w-[70%] p-4">
        {!selectedPage ? (
          <div className="border rounded-lg h-full flex items-center justify-center text-gray-400">
            Select a page to view code
          </div>
        ) : (
          <div className="h-full flex flex-col gap-4">
            {/* HEADER */}
            <div className="border p-4 rounded-lg">
              <p className="text-sm text-gray-500">
                Page: {selectedPage.pageName || "Untitled"}
              </p>
              <p className="text-xs truncate">{selectedPage.figmaUrl}</p>
            </div>

            {/* CODE BLOCK */}
            <div className="border rounded-lg flex-1 p-4 overflow-auto bg-black text-green-400 text-sm">
              {/* abhi dummy */}
              <pre>
                {`// Generated code will come here export default function Component() {
                return <div>Hello UI</div>;
              }`}
              </pre>
            </div>

            {/* CHAT INPUT (future) */}
            <div className="border p-2 rounded-lg flex gap-2">
              <input
                placeholder="Ask to modify UI..."
                className="flex-1 outline-none text-sm"
              />
              <button className="border px-3 text-sm">Send</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectPage;
