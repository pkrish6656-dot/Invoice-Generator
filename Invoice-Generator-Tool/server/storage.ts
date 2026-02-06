import { db } from "./db";
import { 
  users, settings, clients, invoices, invoiceItems,
  type User,
  type Setting, type InsertSetting,
  type Client, type InsertClient,
  type Invoice, type CreateInvoiceRequest, type UpdateInvoiceRequest,
  type InvoiceResponse
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getSettings(userId: string): Promise<Setting | undefined>;
  upsertSettings(userId: string, settings: InsertSetting): Promise<Setting>;
  getClients(userId: string): Promise<Client[]>;
  getClient(id: number): Promise<Client | undefined>;
  createClient(userId: string, client: InsertClient): Promise<Client>;
  updateClient(id: number, userId: string, client: Partial<InsertClient>): Promise<Client>;
  deleteClient(id: number, userId: string): Promise<void>;
  getInvoices(userId: string): Promise<InvoiceResponse[]>;
  getInvoice(id: number): Promise<InvoiceResponse | undefined>;
  createInvoice(userId: string, invoice: CreateInvoiceRequest): Promise<Invoice>;
  updateInvoice(id: number, userId: string, invoice: UpdateInvoiceRequest): Promise<Invoice>;
  deleteInvoice(id: number, userId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getSettings(userId: string): Promise<Setting | undefined> {
    const [setting] = await db.select().from(settings).where(eq(settings.userId, userId));
    return setting;
  }

  async upsertSettings(userId: string, settingData: InsertSetting): Promise<Setting> {
    const existing = await this.getSettings(userId);
    if (existing) {
      const [updated] = await db.update(settings)
        .set({ ...settingData, updatedAt: new Date() })
        .where(eq(settings.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(settings)
        .values({ ...settingData, userId })
        .returning();
      return created;
    }
  }

  async getClients(userId: string): Promise<Client[]> {
    return await db.select().from(clients).where(eq(clients.userId, userId)).orderBy(desc(clients.createdAt));
  }

  async getClient(id: number): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client;
  }

  async createClient(userId: string, clientData: InsertClient): Promise<Client> {
    const [client] = await db.insert(clients).values({ ...clientData, userId }).returning();
    return client;
  }

  async updateClient(id: number, userId: string, clientData: Partial<InsertClient>): Promise<Client> {
    const [updated] = await db.update(clients)
      .set(clientData)
      .where(eq(clients.id, id))
      .returning();
    return updated;
  }

  async deleteClient(id: number, userId: string): Promise<void> {
    await db.delete(clients).where(eq(clients.id, id));
  }

  async getInvoices(userId: string): Promise<InvoiceResponse[]> {
    const rows = await db.query.invoices.findMany({
      where: eq(invoices.userId, userId),
      with: {
        client: true
      },
      orderBy: desc(invoices.issueDate)
    });
    return rows;
  }

  async getInvoice(id: number): Promise<InvoiceResponse | undefined> {
    const invoice = await db.query.invoices.findFirst({
      where: eq(invoices.id, id),
      with: {
        client: true,
        items: true
      }
    });
    return invoice;
  }

  async createInvoice(userId: string, invoiceData: CreateInvoiceRequest): Promise<Invoice> {
    const { items, ...details } = invoiceData;
    const [invoice] = await db.insert(invoices).values({ ...details, userId }).returning();
    if (items && items.length > 0) {
      await db.insert(invoiceItems).values(
        items.map(item => ({ ...item, invoiceId: invoice.id }))
      );
    }
    return invoice;
  }

  async updateInvoice(id: number, userId: string, invoiceData: UpdateInvoiceRequest): Promise<Invoice> {
    const { items, ...details } = invoiceData;
    const [invoice] = await db.update(invoices)
      .set(details)
      .where(eq(invoices.id, id))
      .returning();
    if (items) {
      await db.delete(invoiceItems).where(eq(invoiceItems.invoiceId, id));
      if (items.length > 0) {
        await db.insert(invoiceItems).values(
          items.map(item => ({ ...item, invoiceId: id }))
        );
      }
    }
    return invoice;
  }

  async deleteInvoice(id: number, userId: string): Promise<void> {
    await db.delete(invoices).where(eq(invoices.id, id));
  }
}

export const storage = new DatabaseStorage();
