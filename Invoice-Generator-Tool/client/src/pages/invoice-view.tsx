import { Layout } from "@/components/layout";
import { useInvoice } from "@/hooks/use-invoices";
import { useSettings } from "@/hooks/use-settings";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Printer, ArrowLeft, Download, Mail } from "lucide-react";
import { format } from "date-fns";

export default function InvoiceView() {
  const [_, params] = useRoute("/invoices/:id");
  const id = params?.id ? parseInt(params.id) : 0;
  
  const { data: invoice, isLoading: loadingInvoice } = useInvoice(id);
  const { data: settings, isLoading: loadingSettings } = useSettings();

  if (loadingInvoice || loadingSettings) {
    return (
      <Layout>
        <div className="space-y-8 max-w-4xl mx-auto">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-[800px] rounded-xl" />
        </div>
      </Layout>
    );
  }

  if (!invoice) return <div>Invoice not found</div>;

  const currencySymbol = settings?.currency === "USD" ? "$" : 
                        settings?.currency === "EUR" ? "€" : 
                        settings?.currency === "GBP" ? "£" : "$";

  const total = invoice.items?.reduce((sum: number, item: any) => sum + (Number(item.quantity) * Number(item.price)), 0) || 0;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between no-print">
          <div className="flex items-center gap-4">
            <Link href="/invoices">
              <Button variant="outline" size="icon">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-display font-bold text-foreground">
                Invoice {invoice.invoiceNumber}
              </h1>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="w-4 h-4 mr-2" />
              Print
            </Button>
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              PDF
            </Button>
            <Button>
              <Mail className="w-4 h-4 mr-2" />
              Send to Client
            </Button>
          </div>
        </div>

        {/* Invoice Paper */}
        <div className="invoice-paper">
          <div className="flex justify-between items-start mb-12">
            <div>
              {settings?.logoUrl && (
                <img src={settings.logoUrl} alt="Logo" className="h-16 w-auto mb-4 object-contain" />
              )}
              <h2 className="text-xl font-bold">{settings?.businessName}</h2>
              <p className="text-gray-600 whitespace-pre-line">{settings?.businessAddress}</p>
              {settings?.taxId && <p className="text-gray-600 mt-2">Tax ID: {settings.taxId}</p>}
            </div>
            <div className="text-right">
              <h1 className="text-4xl font-display font-bold text-gray-900 mb-2">INVOICE</h1>
              <p className="text-gray-600 font-medium text-lg">#{invoice.invoiceNumber}</p>
            </div>
          </div>

          <div className="flex justify-between items-start mb-12 border-t pt-8">
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Bill To</p>
              <h3 className="text-lg font-bold">{invoice.client?.name}</h3>
              <p className="text-gray-600 whitespace-pre-line">{invoice.client?.address}</p>
              <p className="text-gray-600">{invoice.client?.email}</p>
            </div>
            <div className="text-right space-y-2">
              <div>
                <span className="text-gray-500 mr-4">Issue Date:</span>
                <span className="font-medium">{format(new Date(invoice.issueDate), "MMM dd, yyyy")}</span>
              </div>
              <div>
                <span className="text-gray-500 mr-4">Due Date:</span>
                <span className="font-medium">{format(new Date(invoice.dueDate), "MMM dd, yyyy")}</span>
              </div>
            </div>
          </div>

          <table className="w-full mb-8">
            <thead>
              <tr className="border-b-2 border-gray-900">
                <th className="text-left py-3 text-sm font-bold uppercase tracking-wider">Description</th>
                <th className="text-right py-3 text-sm font-bold uppercase tracking-wider">Qty</th>
                <th className="text-right py-3 text-sm font-bold uppercase tracking-wider">Price</th>
                <th className="text-right py-3 text-sm font-bold uppercase tracking-wider">Total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items?.map((item: any, index: number) => (
                <tr key={index} className="border-b border-gray-200">
                  <td className="py-4 text-gray-800">{item.description}</td>
                  <td className="py-4 text-right text-gray-800">{item.quantity}</td>
                  <td className="py-4 text-right text-gray-800">{currencySymbol}{Number(item.price).toFixed(2)}</td>
                  <td className="py-4 text-right font-medium text-gray-900">
                    {currencySymbol}{(Number(item.quantity) * Number(item.price)).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end mb-12">
            <div className="w-1/3">
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">{currencySymbol}{total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span className="text-gray-600">Tax (0%)</span>
                <span className="font-medium">{currencySymbol}0.00</span>
              </div>
              <div className="flex justify-between py-4 text-xl font-bold">
                <span>Total</span>
                <span>{currencySymbol}{total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {invoice.notes && (
            <div className="border-t pt-8">
              <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Notes</p>
              <p className="text-gray-600 whitespace-pre-line">{invoice.notes}</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
