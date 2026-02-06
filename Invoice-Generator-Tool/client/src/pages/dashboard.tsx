import { Layout } from "@/components/layout";
import { StatsCard } from "@/components/stats-card";
import { useInvoices } from "@/hooks/use-invoices";
import { useClients } from "@/hooks/use-clients";
import { useSettings } from "@/hooks/use-settings";
import { DollarSign, FileText, Users, TrendingUp, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const { data: invoices, isLoading: loadingInvoices } = useInvoices();
  const { data: clients, isLoading: loadingClients } = useClients();
  const { data: settings } = useSettings();

  const currency = settings?.currency || "USD";

  const totalRevenue = invoices?.reduce((sum, inv) => {
    if (inv.status === "paid" || inv.status === "sent") {
      // Logic to sum invoice items would go here if we had items in the list response
      // For now, assume a placeholder calculation or update list endpoint to return totals
      return sum; 
    }
    return sum;
  }, 0) || 0;

  const paidInvoices = invoices?.filter(i => i.status === "paid").length || 0;
  const pendingInvoices = invoices?.filter(i => i.status === "sent" || i.status === "draft").length || 0;
  
  // Fake chart data for visual
  const chartData = [
    { name: 'Jan', total: 1200 },
    { name: 'Feb', total: 2100 },
    { name: 'Mar', total: 1800 },
    { name: 'Apr', total: 2400 },
    { name: 'May', total: 3200 },
    { name: 'Jun', total: 2800 },
  ];

  if (loadingInvoices || loadingClients) {
    return (
      <Layout>
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-10 w-32" />
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
          </div>
          <Skeleton className="h-96 rounded-xl" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Overview of your business performance</p>
          </div>
          <Link href="/invoices">
            <Button className="w-full sm:w-auto shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all">
              <Plus className="w-4 h-4 mr-2" />
              New Invoice
            </Button>
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Total Revenue"
            value={`$${totalRevenue.toLocaleString()}`}
            description="+20.1% from last month"
            icon={DollarSign}
            trend="up"
          />
          <StatsCard
            title="Invoices"
            value={invoices?.length.toString() || "0"}
            description={`${pendingInvoices} pending`}
            icon={FileText}
          />
          <StatsCard
            title="Clients"
            value={clients?.length.toString() || "0"}
            description="+2 new this month"
            icon={Users}
            trend="up"
          />
          <StatsCard
            title="Paid Invoices"
            value={paidInvoices.toString()}
            description="Processing nicely"
            icon={TrendingUp}
            trend="up"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-7">
          <Card className="col-span-4 border-none shadow-lg">
            <CardHeader>
              <CardTitle>Revenue Overview</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis 
                      dataKey="name" 
                      stroke="#888888" 
                      fontSize={12} 
                      tickLine={false} 
                      axisLine={false} 
                    />
                    <YAxis
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `$${value}`}
                    />
                    <Tooltip 
                      cursor={{ fill: 'transparent' }}
                      contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                    />
                    <Bar 
                      dataKey="total" 
                      fill="hsl(var(--primary))" 
                      radius={[4, 4, 0, 0]} 
                      className="fill-primary hover:fill-primary/80 transition-colors"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
          
          <Card className="col-span-3 border-none shadow-lg">
            <CardHeader>
              <CardTitle>Recent Invoices</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {invoices?.slice(0, 5).map((invoice) => (
                  <div key={invoice.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors">
                    <div className="space-y-1">
                      <p className="text-sm font-medium leading-none">{invoice.invoiceNumber}</p>
                      <p className="text-xs text-muted-foreground">{invoice.client?.name}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "px-2.5 py-0.5 rounded-full text-xs font-medium capitalize",
                        invoice.status === 'paid' ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" :
                        invoice.status === 'sent' ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" :
                        "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                      )}>
                        {invoice.status}
                      </div>
                    </div>
                  </div>
                ))}
                {(!invoices || invoices.length === 0) && (
                  <div className="text-center py-8 text-muted-foreground">
                    No invoices found.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
