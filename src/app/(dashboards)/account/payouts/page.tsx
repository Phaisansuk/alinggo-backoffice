import { PageHeader } from "@/components/shared/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PayoutHistoryTable } from "@/app/(dashboards)/account/components/payout-history-table";
import { PayoutSettingsForm } from "@/app/(dashboards)/account/components/payout-settings-form";

export default function PayoutsPage() {
  return (
    <div>
      <PageHeader
        title="My Payouts"
        description="Manage your payout information and view your payment history."
      />
      <Tabs defaultValue="history">
        <TabsList className="mb-4">
          <TabsTrigger value="history">Payout History</TabsTrigger>
          <TabsTrigger value="settings">Payout Settings</TabsTrigger>
        </TabsList>
        <TabsContent value="history">
          <PayoutHistoryTable />
        </TabsContent>
        <TabsContent value="settings">
          <PayoutSettingsForm />
        </TabsContent>
      </Tabs>
    </div>
  );
}