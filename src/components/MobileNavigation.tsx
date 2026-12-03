"use client";

import {
  Home,
  Heart,
  Clock3,
  Download,
} from "lucide-react";

type Tab = "home" | "favorites" | "history" | "downloads";

interface Props {
  activeTab: Tab;
  onChange: (tab: Tab) => void;
}

const items = [
  { id: "home" as Tab, label: "Home", icon: Home },
  { id: "favorites" as Tab, label: "Favorites", icon: Heart },
  { id: "history" as Tab, label: "Recent", icon: Clock3 },
  { id: "downloads" as Tab, label: "Downloads", icon: Download },
];

export default function MobileNavigation({ activeTab, onChange }: Props) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/[0.08] bg-[#051A12]/95 backdrop-blur-xl lg:hidden">
      <div className="mx-auto flex max-w-lg items-center justify-around px-2 pb-[env(safe-area-inset-bottom)] pt-2">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onChange(item.id)}
              className={`flex flex-1 flex-col items-center gap-1 rounded-xl px-2 py-2.5 transition ${
                isActive
                  ? "text-[#00D978]"
                  : "text-gray-500 hover:text-gray-300"
              }`}
              aria-label={item.label}
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${
                  isActive ? "bg-[#00D978]/15" : ""
                }`}
              >
                <Icon
                  size={22}
                  strokeWidth={isActive ? 2.4 : 2}
                  fill={
                    item.id === "favorites" && isActive
                      ? "currentColor"
                      : "none"
                  }
                />
              </div>
              <span className="text-[10px] font-semibold tracking-wide">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}