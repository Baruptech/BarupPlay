
"use client";

import { X, Smartphone, Share, MoreVertical } from "lucide-react";

interface Props {
  onClose: () => void;
}

export default function InstallInstructions({
  onClose,
}: Props) {
const isIOS =
  typeof navigator !== "undefined" &&
  /iphone|ipad|ipod/i.test(navigator.userAgent);
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-5 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#09251A] p-6 text-white shadow-2xl">

        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">
              Install BarupPlay
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Enjoy BarupPlay like a mobile app.
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close installation instructions"
            className="rounded-full bg-white/10 p-2"
          >
            <X size={20} />
          </button>
        </div>

        {isIOS ? (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <Share className="text-[#00D978]" size={28} />
              <p className="text-sm text-gray-300">
                1. Open this website in Safari and tap the Share button.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <Smartphone className="text-[#00D978]" size={28} />
              <p className="text-sm text-gray-300">
                2. Select Add to Home Screen.
              </p>
            </div>

            <p className="text-sm text-gray-400">
              3. Confirm by tapping Add.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <MoreVertical className="text-[#00D978]" size={28} />
              <p className="text-sm text-gray-300">
                1. Open the Chrome menu (three dots).
              </p>
            </div>

            <div className="flex items-center gap-4">
              <Smartphone className="text-[#00D978]" size={28} />
              <p className="text-sm text-gray-300">
                2. Select Install app or Add to Home screen.
              </p>
            </div>

            <p className="text-sm text-gray-400">
              3. Confirm the installation.
            </p>
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-7 w-full rounded-xl bg-[#00D978] py-3.5 font-bold text-[#031C13] transition hover:bg-[#39FF88]"
        >
          Got it
        </button>

      </div>
    </div>
  );
}
