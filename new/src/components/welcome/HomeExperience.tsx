"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { OrderWorkspace } from "@/components/menu/OrderWorkspace";
import { NocturneWelcome } from "@/components/welcome/NocturneWelcome";
import { useOrder } from "@/context/OrderContext";

export function HomeExperience() {
  const router = useRouter();
  const { dismissWelcome, setSidebarMode, activeOrder } = useOrder();
  const [overlayOpen, setOverlayOpen] = useState(true);

  const navigateWithFade = (mode: "menu" | "order") => {
    dismissWelcome();
    setOverlayOpen(false);
    setSidebarMode(
      mode === "order" ? (activeOrder ? "add-order" : "cart") : activeOrder ? "status" : "cart"
    );
    window.setTimeout(() => {
      router.push(mode === "order" ? "/menu#order-panel" : "/menu");
    }, 320);
  };

  return (
    <div className="relative min-h-screen bg-[#090706]">
      {/* Underlying menu pre-rendered softly for zero-flash transition */}
      <div
        aria-hidden={overlayOpen}
        className={overlayOpen ? "pointer-events-none h-screen overflow-hidden opacity-25 blur-[2px]" : ""}
      >
        <OrderWorkspace initialPanel="cart" />
      </div>

      <NocturneWelcome
        isOpen={overlayOpen}
        onExploreMenu={() => navigateWithFade("menu")}
        onOrderNow={() => navigateWithFade("order")}
        videoSrc="/videos/nocturne-bg.mp4"
        brandName="The Nocturne"
      />
    </div>
  );
}
