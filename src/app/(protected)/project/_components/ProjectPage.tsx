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
  generatedCode?: string;
};

const ProjectPage = ({ projectId }: Props) => {
  const [pages, setPages] = useState<PageType[]>([]);
  const [figmaUrl, setFigmaUrl] = useState("");
  const [pageName, setPageName] = useState("");
  const [prompt, setPrompt] = useState("");
  const [selectedPage, setSelectedPage] = useState<PageType | null>(null);
  const [generatedCode, setGeneratedCode] = useState("");

  // ✅ FETCH PAGES
  const fetchPages = async () => {
    const res = await fetch(`/api/page?projectId=${projectId}`);
    const data = await res.json();

    if (res.ok) {
      setPages(data);

      // auto select first page (refresh case)
      if (!selectedPage && data.length > 0) {
        setSelectedPage(data[0]);
      }
    }
  };

  // ✅ INITIAL LOAD (FIXED)
  useEffect(() => {
    const load = async () => {
      await fetchPages();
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

    // instant UI update
    setPages((prev) => [data, ...prev]);
    setSelectedPage(data);
  };

  // ✅ SHOW EXISTING CODE (FIXED)
  useEffect(() => {
    if (!selectedPage) return;

    if (selectedPage.generatedCode) return;

    const generate = async () => {
      try {
        let result = "";

        const res = await fetch("/api/generate", {
          method: "POST",
          body: JSON.stringify({
            pageId: selectedPage.id,
          }),
        });

        const reader = res.body?.getReader();
        const decoder = new TextDecoder();

        if (!reader) return;

        let done = false;
        

        while (!done) {
          const { value, done: doneReading } = await reader.read();

          done = doneReading;

          const chunk = decoder.decode(value);
          result += chunk;

          // 🔥 DIRECT pages update (NO separate state)
          setPages((prev) =>
            prev.map((p) =>
              p.id === selectedPage.id ? { ...p, generatedCode: result } : p
            )
          );

          // 🔥 also update selectedPage
          setSelectedPage((prev) =>
            prev ? { ...prev, generatedCode: result } : prev
          );
        }
      } catch (err) {
        console.error(err);
      }
    };

    generate();
  }, [selectedPage]);

  // 🔥 GENERATE ONLY IF NO CODE
  useEffect(() => {
    if (!selectedPage) return;

    // already generated → skip
    if (selectedPage.generatedCode) return;

    const generate = async () => {
      try {
        setGeneratedCode("");

        const res = await fetch("/api/generate", {
          method: "POST",
          body: JSON.stringify({
            pageId: selectedPage.id,
          }),
        });

        const reader = res.body?.getReader();
        const decoder = new TextDecoder();

        if (!reader) return;

        let done = false;
        let result = "";

        while (!done) {
          const { value, done: doneReading } = await reader.read();

          done = doneReading;

          const chunk = decoder.decode(value);
          result += chunk;

          setGeneratedCode(result);
        }

        // update selected page locally
        setSelectedPage((prev) =>
          prev ? { ...prev, generatedCode: result } : prev
        );

        // update list
        setPages((prev) =>
          prev.map((p) =>
            p.id === selectedPage.id ? { ...p, generatedCode: result } : p
          )
        );
      } catch (err) {
        console.error(err);
      }
    };

    generate();
  }, [selectedPage]);

  return (
    <div className="h-full flex">
      {/* LEFT PANEL */}
      <div className="w-[30%] border-r p-4 flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Add URL</h2>

        <input
          placeholder="Figma URL"
          value={figmaUrl}
          onChange={(e) => setFigmaUrl(e.target.value)}
          className="border p-2 rounded-md text-sm"
        />

        <input
          placeholder="Page Name (optional)"
          value={pageName}
          onChange={(e) => setPageName(e.target.value)}
          className="border p-2 rounded-md text-sm"
        />

        <textarea
          placeholder="Describe UI (optional)"
          className="border p-2 rounded-md text-sm h-24"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />

        <Button onClick={handleAdd}>Create Page</Button>

        {/* LIST */}
        <div className="border-t pt-4 flex-1 overflow-y-auto">
          <p className="text-sm text-gray-500 mb-2">Added pages</p>

          <div className="flex flex-col gap-2">
            {pages.map((p) => (
              <div
                key={p.id}
                onClick={() => setSelectedPage(p)}
                className={`border p-2 rounded-md text-xs cursor-pointer ${
                  selectedPage?.id === p.id ? "bg-neutral-600 text-white" : ""
                }`}
              >
                {p.pageName && <p className="text-white">Page: {p.pageName}</p>}
                <p className="truncate">{p.figmaUrl}</p>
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

            {/* CODE */}
            <div className="border rounded-lg flex-1 p-4 overflow-auto bg-black text-green-400 text-sm min-h-fit">
              {!selectedPage.generatedCode ? (
                <p>Thinking...</p>
              ) : (
                <pre>{selectedPage.generatedCode}</pre>
              )}
            </div>

            {/* CHAT INPUT */}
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
