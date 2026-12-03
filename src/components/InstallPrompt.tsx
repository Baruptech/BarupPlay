
"use client";

import { useEffect, useState } from "react";
import {
  Download,
  X,
  Smartphone,
  ShieldCheck,
} from "lucide-react";

import { useInstallPrompt } from "@/hooks/useInstallPrompt";
import InstallInstructions from "./InstallInstructions";

export default function InstallPrompt() {
  const {
    deferredPrompt,
    isInstalled,
    installApp,
  } = useInstallPrompt();

  const [dismissed, setDismissed] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  if (isInstalled) return null;

  const handleInstall = async () => {
    if (deferredPrompt) {
      await installApp();
    } else {
      setShowInstructions(true);
    }
  };

  return (
    <>
      {!dismissed && (
        <div className="fixed bottom-5 left-4 right-4 z-50 mx-auto max-w-md rounded-2xl border border-[#00D978]/30 bg-[#09251A] p-4 shadow-2xl shadow-black/40">

          <div className="flex items-start gap-3">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#031C13]">
              <img
                src="/icons/icon-192.png"
                alt="BarupPlay"
                className="h-10 w-10 rounded-lg"
              />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="font-bold text-white">
                Install BarupPlay
              </h3>

              <p className="mt-1 text-xs leading-5 text-gray-400">
                Add BarupPlay to your phone for a
                faster, app-like experience.
              </p>
            </div>

            <button
              onClick={() => setDismissed(true)}
              aria-label="Dismiss installation popup"
              className="text-gray-400 hover:text-white"
            >
              <X size={19} />
            </button>

          </div>

          <button
            onClick={handleInstall}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#00D978] py-3 font-bold text-[#031C13] transition hover:bg-[#39FF88]"
          >
            <Download size={19} />
            {deferredPrompt ? "Install App" : "How to Install"}
          </button>

          <div className="mt-3 flex items-center justify-center gap-4 text-[10px] text-gray-400">
            <span className="flex items-center gap-1">
              <Smartphone size={12} />
              Mobile ready
            </span>

            <span className="flex items-center gap-1">
              <ShieldCheck size={12} />
              Secure
            </span>
          </div>

        </div>
      )}

      {showInstructions && (
        <InstallInstructions
          onClose={() => setShowInstructions(false)}
        />
      )}
    </>
  );
}
