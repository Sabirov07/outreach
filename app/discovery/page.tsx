import { DiscoveryClient } from "@/components/discovery/discovery-client";

export default function DiscoveryPage() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
        <div>
          <h1 className="text-sm font-semibold text-white">Lead Discovery</h1>
          <p className="text-xs text-zinc-500">
            Find companies via Google Maps — auto-detect website quality
          </p>
        </div>
      </div>
      <div className="flex-1 overflow-hidden">
        <DiscoveryClient />
      </div>
    </div>
  );
}
