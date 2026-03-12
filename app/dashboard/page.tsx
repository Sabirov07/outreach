import { getLeads } from "@/app/actions/leads";
import { LeadsTable } from "@/components/leads/leads-table";
import { StatsCards } from "@/components/dashboard/stats-cards";

export const dynamic = "force-dynamic";

// Mock data when database is not connected
const MOCK_LEADS = [
  { id: "1", companyName: "PH Delta", website: null, websiteQuality: "NO_WEBSITE", email: "kontakt@phdelta.pl", phone: "+48 123 456 789", country: "Poland", industry: "Food Distribution", status: "NEW", priority: "HIGH", notes: "Food & pet products", googleRating: 4.5, lastContacted: null, createdAt: new Date(), emails: [], followUps: [] },
  { id: "2", companyName: "Dick Inter", website: "dickinter.pl", websiteQuality: "OLD", email: "biuro@dickinter.pl", phone: "+48 111 222 333", country: "Poland", industry: "Food Distribution", status: "CONTACTED", priority: "HIGH", notes: "Nestle, Pudliszki distributor", googleRating: 4.2, lastContacted: new Date(Date.now() - 86400000 * 2), createdAt: new Date(), emails: [{id: "1", subject: "Intro email", sentAt: new Date(Date.now() - 86400000 * 2), type: "outbound"}], followUps: [] },
  { id: "3", companyName: "Kamil Hibner Krab", website: null, websiteQuality: "NO_WEBSITE", email: "handel@khibner.pl", phone: "+48 444 555 666", country: "Poland", industry: "Seafood Distribution", status: "READY", priority: "MEDIUM", notes: "Fish & seafood", googleRating: 4.8, lastContacted: null, createdAt: new Date(), emails: [], followUps: [] },
  { id: "4", companyName: "Wihub", website: null, websiteQuality: "NO_WEBSITE", email: "info@wihub.pl", phone: "+48 777 888 999", country: "Poland", industry: "Fruit & Vegetable", status: "NEW", priority: "LOW", notes: "Fruits & vegetables", googleRating: 4.0, lastContacted: null, createdAt: new Date(), emails: [], followUps: [] },
  { id: "5", companyName: "Mika Fresh", website: null, websiteQuality: "NO_WEBSITE", email: "biuro@mikafresh.pl", phone: "+48 000 111 222", country: "Poland", industry: "Fresh Produce", status: "NEW", priority: "MEDIUM", notes: "Fresh produce distributor", googleRating: 3.9, lastContacted: null, createdAt: new Date(), emails: [], followUps: [] },
];

export default async function DashboardPage() {
  let leads;
  
  try {
    leads = await getLeads();
  } catch (e) {
    // Use mock data if database not connected
    leads = MOCK_LEADS;
  }

  return (
    <div className="flex h-full flex-col">
      {/* Compact Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800/50 bg-zinc-950/50">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-semibold text-white">Leads</h1>
          <span className="px-2 py-0.5 text-xs font-medium bg-zinc-800 rounded-full text-zinc-400">
            {leads?.length || 0}
          </span>
        </div>
      </div>
      
      {/* Stats */}
      <StatsCards leads={leads || []} />
      
      {/* Table */}
      <div className="flex-1 overflow-hidden">
        <LeadsTable initialLeads={leads || []} />
      </div>
    </div>
  );
}
