import { Layout } from "@/components/layout";
import { useCreateInvoice, useUpdateInvoice, useInvoice } from "@/hooks/use-invoices";
import { useClients } from "@/hooks/use-clients";
import { useSettings } from "@/hooks/use-settings";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import { createInvoiceWithItemsSchema, type CreateInvoiceRequest } from "@shared/routes";
import { Plus, Trash2, Save, ArrowLeft } from "lucide-react";
import { Link, useLocation, useRoute } from "wouter";
import { useEffect } from "react";
import { format } from "date-fns";

export default function InvoiceEditor() {
  const [match, params] = useRoute("/invoices/:id/edit");
  const isEditing = !!match;
  const id = params?.id ? parseInt(params.id) : 0;
  
  const [_, setLocation] = useLocation();
  const { data: invoice, isLoading: loadingInvoice } = useInvoice(id);
  const { data: clients, isLoading: loadingClients } = useClients();
  const { data: settings } = useSettings();
  
  const createInvoice = useCreateInvoice();
  const updateInvoice = useUpdateInvoice();
  const { toast } = useToast();

  const form = useForm<CreateInvoiceRequest>({
    resolver: zodResolver(createInvoiceWithItemsSchema),
    defaultValues: {
      invoiceNumber: `INV-${Math.floor(Math.random() * 10000)}`,
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: "draft",
      items: [{ description: "", quantity: "1", price: "0" }],
      notes: "",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  // Watch items to calculate total
  const watchedItems = form.watch("items");
  const total = watchedItems?.reduce((sum, item) => sum + (Number(item.quantity) * Number(item.price) || 0), 0) || 0;

  useEffect(() => {
    if (isEditing && invoice) {
      form.reset({
        clientId: invoice.clientId,
        invoiceNumber: invoice.invoiceNumber,
        issueDate: format(new Date(invoice.issueDate), "yyyy-MM-dd"),
        dueDate: format(new Date(invoice.dueDate), "yyyy-MM-dd"),
        status: invoice.status as any,
        notes: invoice.notes || "",
        items: invoice.items?.map(item => ({
          description: item.description,
          quantity: String(item.quantity),
          price: String(item.price)
        })) || [{ description: "", quantity: "1", price: "0" }]
      });
    }
  }, [isEditing, invoice, form]);

  const onSubmit = (data: CreateInvoiceRequest) => {
    if (isEditing) {
      updateInvoice.mutate({ id, ...data }, {
        onSuccess: () => {
          toast({ title: "Success", description: "Invoice updated successfully" });
          setLocation("/invoices");
        },
        onError: (err) => {
          toast({ title: "Error", description: err.message, variant: "destructive" });
        }
      });
    } else {
      createInvoice.mutate(data, {
        onSuccess: () => {
          toast({ title: "Success", description: "Invoice created successfully" });
          setLocation("/invoices");
        },
        onError: (err) => {
          toast({ title: "Error", description: err.message, variant: "destructive" });
        }
      });
    }
  };

  if (loadingClients || (isEditing && loadingInvoice)) {
    return (
      <Layout>
        <div className="space-y-8">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-96 rounded-xl" />
        </div>
      </Layout>
    );
  }

  const currencySymbol = settings?.currency === "USD" ? "$" : 
                        settings?.currency === "EUR" ? "€" : 
                        settings?.currency === "GBP" ? "£" : "$";

  return (
    <Layout>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/invoices">
                <Button variant="outline" size="icon">
                  <ArrowLeft className="w-4 h-4" />
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-display font-bold text-foreground">
                  {isEditing ? "Edit Invoice" : "New Invoice"}
                </h1>
                <p className="text-muted-foreground mt-1">
                  {isEditing ? `Editing ${invoice?.invoiceNumber}` : "Create a new invoice"}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={createInvoice.isPending || updateInvoice.isPending}>
                <Save className="w-4 h-4 mr-2" />
                Save Invoice
              </Button>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle>Invoice Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="clientId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Client</FormLabel>
                          <Select 
                            onValueChange={(val) => field.onChange(parseInt(val))} 
                            value={field.value?.toString()}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a client" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {clients?.map((client) => (
                                <SelectItem key={client.id} value={client.id.toString()}>
                                  {client.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="invoiceNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Invoice Number</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid sm:grid-cols-3 gap-6">
                    <FormField
                      control={form.control}
                      name="issueDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Issue Date</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="dueDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Due Date</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Status</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Status" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="draft">Draft</SelectItem>
                              <SelectItem value="sent">Sent</SelectItem>
                              <SelectItem value="paid">Paid</SelectItem>
                              <SelectItem value="void">Void</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Line Items</CardTitle>
                  <Button type="button" variant="outline" size="sm" onClick={() => append({ description: "", quantity: "1", price: "0" })}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Item
                  </Button>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[40%]">Description</TableHead>
                        <TableHead className="w-[20%]">Quantity</TableHead>
                        <TableHead className="w-[20%]">Price</TableHead>
                        <TableHead className="w-[10%]">Total</TableHead>
                        <TableHead className="w-[10%]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {fields.map((field, index) => (
                        <TableRow key={field.id}>
                          <TableCell>
                            <FormField
                              control={form.control}
                              name={`items.${index}.description`}
                              render={({ field }) => (
                                <Input {...field} placeholder="Item description" />
                              )}
                            />
                          </TableCell>
                          <TableCell>
                            <FormField
                              control={form.control}
                              name={`items.${index}.quantity`}
                              render={({ field }) => (
                                <Input type="text" {...field} />
                              )}
                            />
                          </TableCell>
                          <TableCell>
                            <FormField
                              control={form.control}
                              name={`items.${index}.price`}
                              render={({ field }) => (
                                <Input type="text" {...field} />
                              )}
                            />
                          </TableCell>
                          <TableCell className="font-medium">
                            {currencySymbol}{(Number(form.watch(`items.${index}.quantity`) || 0) * Number(form.watch(`items.${index}.price`) || 0)).toFixed(2)}
                          </TableCell>
                          <TableCell>
                            <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>

                  <div className="flex justify-end mt-6">
                    <div className="w-1/3 space-y-2">
                      <div className="flex justify-between py-2 border-t border-border font-bold text-lg">
                        <span>Total</span>
                        <span>{currencySymbol}{total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-8">
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle>Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Additional Notes</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Bank details, payment terms, thank you note..." 
                            className="min-h-[150px]"
                            {...field} 
                            value={field.value || ''}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </Form>
    </Layout>
  );
}
