type Props = {
  projectId: string;
};

const ProjectPage = ({ projectId }: Props) => {
  return (
    <div className="h-full flex">
      {/* LEFT PANEL */}
      <div className="w-[30%] border-r p-4 flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Figma Input</h2>

        {/* URL input */}
        <input
          placeholder="Paste Figma URL..."
          className="border p-2 rounded-md text-sm"
        />

        {/* Page number */}
        <input
          placeholder="Page Number (optional)"
          className="border p-2 rounded-md text-sm"
        />

        {/* Prompt */}
        <textarea
          placeholder="Describe what you want (optional)..."
          className="border p-2 rounded-md text-sm h-24"
        />

        {/* Button */}
        <button className="bg-black text-white py-2 rounded-md cursor-pointer">
          Generate Code
        </button>

        {/* Divider */}
        <div className="border-t pt-4">
          <p className="text-sm text-gray-500">
            Added pages will appear here...
          </p>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="w-[70%] p-4">
        {/* <h2 className="text-lg font-semibold mb-4">Output</h2> */}

        <div className="border rounded-lg h-full flex items-center justify-center text-gray-400">
          Generated code will appear here
        </div>
      </div>
    </div>
  );
};

export default ProjectPage;
