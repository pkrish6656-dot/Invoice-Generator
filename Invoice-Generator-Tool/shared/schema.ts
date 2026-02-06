import { pgTable, text, serial, integer, boolean, timestamp, date, decimal, varchar } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === AUTH MODELS (Inlined to avoid missing exports/modules) ===

export const users = pgTable("users", {
  id: varchar("id").primaryKey(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// === TABLE DEFINITIONS ===

export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  businessName: text("business_name").notNull(),
  businessAddress: text("business_address"),
  logoUrl: text("logo_url"),
  taxId: text("tax_id"),
  currency: text("currency").default("USD").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  email: text("email"),
  address: text("address"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const invoices = pgTable("invoices", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  clientId: integer("client_id").notNull().references(() => clients.id),
  invoiceNumber: text("invoice_number").notNull(),
  issueDate: date("issue_date").notNull(),
  dueDate: date("due_date").notNull(),
  status: text("status", { enum: ["draft", "sent", "paid", "void"] }).default("draft").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const invoiceItems = pgTable("invoice_items", {
  id: serial("id").primaryKey(),
  invoiceId: integer("invoice_id").notNull().references(() => invoices.id, { onDelete: 'cascade' }),
  description: text("description").notNull(),
  quantity: decimal("quantity").notNull(),
  price: decimal("price").notNull(),
});

// === RELATIONS ===

export const settingsRelations = relations(settings, ({ one }) => ({
  user: one(users, {
    fields: [settings.userId],
    references: [users.id],
  }),
}));

export const clientsRelations = relations(clients, ({ one, many }) => ({
  user: one(users, {
    fields: [clients.userId],
    references: [users.id],
  }),
  invoices: many(invoices),
}));

export const invoicesRelations = relations(invoices, ({ one, many }) => ({
  user: one(users, {
    fields: [invoices.userId],
    references: [users.id],
  }),
  client: one(clients, {
    fields: [invoices.clientId],
    references: [clients.id],
  }),
  items: many(invoiceItems),
}));

export const invoiceItemsRelations = relations(invoiceItems, ({ one }) => ({
  invoice: one(invoices, {
    fields: [invoiceItems.invoiceId],
    references: [invoices.id],
  }),
}));

// === BASE SCHEMAS ===

export const insertSettingsSchema = createInsertSchema(settings).omit({ id: true, userId: true, updatedAt: true });
export const insertClientSchema = createInsertSchema(clients).omit({ id: true, userId: true, createdAt: true });
export const insertInvoiceSchema = createInsertSchema(invoices).omit({ id: true, userId: true, createdAt: true });
export const insertInvoiceItemSchema = createInsertSchema(invoiceItems).omit({ id: true, invoiceId: true });

// === EXPLICIT API CONTRACT TYPES ===

export type Setting = typeof settings.$inferSelect;
export type InsertSetting = z.infer<typeof insertSettingsSchema>;
export type Client = typeof clients.$inferSelect;
export type InsertClient = z.infer<typeof insertClientSchema>;
export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type InvoiceItem = typeof invoiceItems.$inferSelect;
export type InsertInvoiceItem = z.infer<typeof insertInvoiceItemSchema>;

// Request types
export type CreateSettingRequest = InsertSetting;
export type UpdateSettingRequest = Partial<InsertSetting>;
export type CreateClientRequest = InsertClient;
export type UpdateClientRequest = Partial<InsertClient>;

// Invoice creation/update includes items
// Coerce quantity and price to numbers to handle string inputs from forms
export const createInvoiceWithItemsSchema = insertInvoiceSchema.extend({
  items: z.array(insertInvoiceItemSchema.extend({
    quantity: z.coerce.string(),
    price: z.coerce.string(),
  })),
});
export type CreateInvoiceRequest = z.infer<typeof createInvoiceWithItemsSchema>;

export const updateInvoiceWithItemsSchema = insertInvoiceSchema.partial().extend({
  items: z.array(insertInvoiceItemSchema.extend({
    quantity: z.coerce.string(),
    price: z.coerce.string(),
  })).optional(),
});
export type UpdateInvoiceRequest = z.infer<typeof updateInvoiceWithItemsSchema>;


// Response types
export type SettingResponse = Setting;
export type ClientResponse = Client;
export type InvoiceResponse = Invoice & { client?: Client, items?: InvoiceItem[] };
