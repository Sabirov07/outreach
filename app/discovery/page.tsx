import { DiscoveryClient } from "@/components/discovery/discovery-client";

export default function DiscoveryPage() {
  return (
    <div className="flex h-full flex-col">
      {/* Compact Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800/50 bg-zinc-950/50">
        <div className="flex items-center gap-3">
          <h1 className="text-base font-semibold text-white">Discovery</h1>
          <span className="text-xs text-zinc-500">Find companies via Google Maps</span>
        </div>
      </div>
      
      <div className="flex-1 overflow-hidden">
        <DiscoveryClient />
      </div>
    </div>
  );
}
