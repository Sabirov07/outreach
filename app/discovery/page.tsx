import { DiscoveryClient } from "@/components/discovery/discovery-client";
import { PageHeader } from "@/components/layout/page-header";

export default function DiscoveryPage() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader title="Discovery" subtitle="Find companies via Google Maps" />

      <div className="flex-1 overflow-hidden">
        <DiscoveryClient />
      </div>
    </div>
  );
}
