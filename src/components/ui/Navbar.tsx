"use client";

import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const session = useSession();
  const router = useRouter();
  return (
    <div className="w-full border-b px-6 h-[10vh] flex items-center justify-between">
      {/* LEFT */}
      <h1
        onClick={() => router.push("/dashboard")}
        className="text-lg font-semibold cursor-pointer"
      >
        FigmaForge
      </h1>

      <h1>{session.data?.user.email}</h1>

      {/* RIGHT */}
      <button
        onClick={() => signOut()}
        className="border px-4 py-2 text-sm cursor-pointer hover:bg-gray-100 hover:text-black"
      >
        Logout
      </button>
    </div>
  );
}
