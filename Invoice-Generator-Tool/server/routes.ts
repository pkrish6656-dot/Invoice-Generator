import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

const MOCK_USER_ID = "static-user-id";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Mock user middleware for all API routes
  app.use("/api", (req: any, _res, next) => {
    req.user = { claims: { sub: MOCK_USER_ID } };
    next();
  });

  // Settings Routes
  app.get(api.settings.get.path, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const settings = await storage.getSettings(userId);
    if (!settings) {
      return res.status(404).json({ message: "Settings not found" });
    }
    res.json(settings);
  });

  app.post(api.settings.update.path, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.settings.update.input.parse(req.body);
      const settings = await storage.upsertSettings(userId, input);
      res.json(settings);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
    }
  });

  // Clients Routes
  app.get(api.clients.list.path, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const clients = await storage.getClients(userId);
    res.json(clients);
  });

  app.get(api.clients.get.path, async (req: any, res) => {
    const client = await storage.getClient(Number(req.params.id));
    if (!client || client.userId !== req.user.claims.sub) {
      return res.status(404).json({ message: "Client not found" });
    }
    res.json(client);
  });

  app.post(api.clients.create.path, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.clients.create.input.parse(req.body);
      const client = await storage.createClient(userId, input);
      res.status(201).json(client);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
    }
  });

  app.put(api.clients.update.path, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = Number(req.params.id);
      
      const existing = await storage.getClient(id);
      if (!existing || existing.userId !== userId) {
        return res.status(404).json({ message: "Client not found" });
      }

      const input = api.clients.update.input.parse(req.body);
      const client = await storage.updateClient(id, userId, input);
      res.json(client);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
    }
  });

  app.delete(api.clients.delete.path, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const id = Number(req.params.id);
    const existing = await storage.getClient(id);
    if (!existing || existing.userId !== userId) {
      return res.status(404).json({ message: "Client not found" });
    }
    await storage.deleteClient(id, userId);
    res.status(204).send();
  });

  // Invoices Routes
  app.get(api.invoices.list.path, async (req: any, res) => {
    const userId = req.user.claims.sub;
    let invoices = await storage.getInvoices(userId);

    if (invoices.length === 0) {
      const existingClients = await storage.getClients(userId);
      let clientId: number;
      
      if (existingClients.length === 0) {
        const client = await storage.createClient(userId, {
          name: "Acme Corp",
          email: "billing@acme.com",
          address: "123 Business Rd, Tech City",
        });
        clientId = client.id;
      } else {
        clientId = existingClients[0].id;
      }

      await storage.createInvoice(userId, {
        clientId,
        invoiceNumber: "INV-001",
        issueDate: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: "draft",
        notes: "Thank you for your business!",
        items: [
          { description: "Web Development Services", quantity: "10", price: "150" },
          { description: "Hosting Setup", quantity: "1", price: "50" },
        ]
      });

      invoices = await storage.getInvoices(userId);
    }

    res.json(invoices);
  });

  app.get(api.invoices.get.path, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const id = Number(req.params.id);
    const invoice = await storage.getInvoice(id);
    
    if (!invoice || invoice.userId !== userId) {
      return res.status(404).json({ message: "Invoice not found" });
    }
    res.json(invoice);
  });

  app.post(api.invoices.create.path, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.invoices.create.input.parse(req.body);
      const invoice = await storage.createInvoice(userId, input);
      res.status(201).json(invoice);
    } catch (err) {
      console.error(err);
      if (err instanceof z.ZodError) {
        res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.put(api.invoices.update.path, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = Number(req.params.id);
      
      const existing = await storage.getInvoice(id);
      if (!existing || existing.userId !== userId) {
        return res.status(404).json({ message: "Invoice not found" });
      }

      const input = api.invoices.update.input.parse(req.body);
      const invoice = await storage.updateInvoice(id, userId, input);
      res.json(invoice);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.delete(api.invoices.delete.path, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const id = Number(req.params.id);
    const existing = await storage.getInvoice(id);
    if (!existing || existing.userId !== userId) {
      return res.status(404).json({ message: "Invoice not found" });
    }
    await storage.deleteInvoice(id, userId);
    res.status(204).send();
  });

  return httpServer;
}
