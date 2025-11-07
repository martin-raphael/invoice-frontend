"use client";

import { useState, useEffect } from "react";
import { Invoice, InvoiceItem, Client } from "@/types/invoice";
import { invoiceService } from "@/services/invoice.service";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api-client";
import {
  Plus,
  Trash2,
  Calendar,
  User,
  DollarSign,
  Percent,
} from "lucide-react";

interface InvoiceFormProps {
  invoice?: Invoice;
  onSave?: (invoice: Invoice) => void;
  onCancel?: () => void;
}

const defaultItem: Omit<
  InvoiceItem,
  "id" | "total" | "taxAmount" | "discountAmount" | "netTotal"
> = {
  description: "",
  quantity: 1,
  unitPrice: 0,
  taxRate: 0,
  discount: 0,
};

export function InvoiceForm({ invoice, onSave, onCancel }: InvoiceFormProps) {
  const [clients, setClients] = useState<Client[]>([]);
  const [formData, setFormData] = useState({
    clientId: "",
    issueDate: new Date().toISOString().split("T")[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    currency: "USD",
    taxRate: 0,
    discount: 0,
    notes: "",
    terms: "",
    paymentInstructions: "",
  });
  const [items, setItems] = useState([{ ...defaultItem, id: "1" }]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadClients();
    if (invoice) {
      setFormData({
        clientId: invoice.clientId,
        issueDate: invoice.issueDate.split("T")[0],
        dueDate: invoice.dueDate.split("T")[0],
        currency: invoice.currency,
        taxRate: invoice.taxRate,
        discount: invoice.discount,
        notes: invoice.notes || "",
        terms: invoice.terms || "",
        paymentInstructions: invoice.paymentInstructions || "",
      });
      setItems(
        invoice.items.map((item) => ({
          id: item.id,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          taxRate: item.taxRate,
          discount: item.discount,
        }))
      );
    }
  }, [invoice]);

  const loadClients = async () => {
    try {
      const response = await invoiceService.getClients(); // FIX: Assuming your API returns { success: true, data: clientsArray, pagination: ... }
      setClients(response.data); // <-- CHANGED from response.clients
    } catch (error) {
      console.error("Failed to load clients:", error);
    }
  };

  const calculateItemTotal = (item: (typeof items)[0]) => {
    const subtotal = item.quantity * item.unitPrice;
    const discountAmount = subtotal * (item.discount / 100);
    const taxableAmount = subtotal - discountAmount;
    const taxAmount = taxableAmount * (item.taxRate / 100);
    return {
      subtotal,
      discountAmount,
      taxAmount,
      total: taxableAmount + taxAmount,
    };
  };

  const calculateInvoiceTotal = () => {
    const itemsTotal = items.reduce((sum, item) => {
      const itemTotal = calculateItemTotal(item);
      return sum + itemTotal.total;
    }, 0);

    const discountAmount = itemsTotal * (formData.discount / 100);
    const taxableAmount = itemsTotal - discountAmount;
    const taxAmount = taxableAmount * (formData.taxRate / 100);
    const grandTotal = taxableAmount + taxAmount;

    return {
      subtotal: itemsTotal,
      discountAmount,
      taxAmount,
      grandTotal,
    };
  };

  const addItem = () => {
    setItems([...items, { ...defaultItem, id: Date.now().toString() }]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter((item) => item.id !== id));
    }
  };

  const updateItem = (id: string, field: string, value: any) => {
    setItems(
      items.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const invoiceData = {
        ...formData,
        items: items.map((item) => ({
          description: item.description,
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
          taxRate: Number(item.taxRate),
          discount: Number(item.discount),
        })),
      };

      let result;
      if (invoice) {
        result = await invoiceService.updateInvoice(invoice.id, invoiceData);
      } else {
        result = await invoiceService.createInvoice(invoiceData);
      }

      onSave?.(result.invoice);
    } catch (error) {
      console.error("Failed to save invoice:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const totals = calculateInvoiceTotal();

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Client and Dates */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Invoice Details
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Client *
            </label>
            <select
              required
              value={formData.clientId}
              onChange={(e) =>
                setFormData({ ...formData, clientId: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Select a client</option>
              {clients?.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name}{" "}
                  {client.companyName ? `- ${client.companyName}` : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Issue Date *
            </label>
            <Input
              type="date"
              required
              value={formData.issueDate}
              onChange={(e) =>
                setFormData({ ...formData, issueDate: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Due Date *
            </label>
            <Input
              type="date"
              required
              value={formData.dueDate}
              onChange={(e) =>
                setFormData({ ...formData, dueDate: e.target.value })
              }
            />
          </div>
        </div>
      </Card>

      {/* Items */}
      <Card className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Items
          </h3>
          <Button type="button" onClick={addItem} variant="outline" size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Add Item
          </Button>
        </div>

        <div className="space-y-4">
          {items.map((item, index) => {
            const itemTotal = calculateItemTotal(item);

            return (
              <div
                key={item.id}
                className="grid grid-cols-12 gap-4 items-start p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
              >
                <div className="col-span-5">
                  <Input
                    placeholder="Item description"
                    value={item.description}
                    onChange={(e) =>
                      updateItem(item.id, "description", e.target.value)
                    }
                    required
                  />
                </div>

                <div className="col-span-2">
                  <Input
                    type="number"
                    min="1"
                    step="1"
                    placeholder="Qty"
                    value={item.quantity}
                    onChange={(e) =>
                      updateItem(item.id, "quantity", e.target.value)
                    }
                    required
                  />
                </div>

                <div className="col-span-2">
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Price"
                    value={item.unitPrice}
                    onChange={(e) =>
                      updateItem(item.id, "unitPrice", e.target.value)
                    }
                    required
                  />
                </div>

                <div className="col-span-2">
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    placeholder="Tax %"
                    value={item.taxRate}
                    onChange={(e) =>
                      updateItem(item.id, "taxRate", e.target.value)
                    }
                  />
                </div>

                <div className="col-span-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeItem(item.id)}
                    disabled={items.length === 1}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>

                <div className="col-span-12 text-right">
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Total: ${itemTotal.total.toFixed(2)}
                    {item.taxRate > 0 &&
                      ` (Tax: $${itemTotal.taxAmount.toFixed(2)})`}
                    {item.discount > 0 &&
                      ` (Discount: $${itemTotal.discountAmount.toFixed(2)})`}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Totals */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Summary
        </h3>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Subtotal:</span>
            <span className="font-medium">${totals.subtotal.toFixed(2)}</span>
          </div>

          {formData.discount > 0 && (
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">
                Discount ({formData.discount}%):
              </span>
              <span className="font-medium text-red-600">
                -${totals.discountAmount.toFixed(2)}
              </span>
            </div>
          )}

          {formData.taxRate > 0 && (
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">
                Tax ({formData.taxRate}%):
              </span>
              <span className="font-medium">
                ${totals.taxAmount.toFixed(2)}
              </span>
            </div>
          )}

          <div className="flex justify-between border-t border-gray-200 dark:border-gray-700 pt-2">
            <span className="text-lg font-semibold text-gray-900 dark:text-white">
              Grand Total:
            </span>
            <span className="text-lg font-bold text-primary-600">
              ${totals.grandTotal.toFixed(2)}
            </span>
          </div>
        </div>
      </Card>

      {/* Notes and Terms */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Notes
            </label>
            <textarea
              rows={3}
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Additional notes for the client..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Terms & Conditions
            </label>
            <textarea
              rows={3}
              value={formData.terms}
              onChange={(e) =>
                setFormData({ ...formData, terms: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Payment terms and conditions..."
            />
          </div>
        </div>
      </Card>

      {/* Actions */}
      <div className="flex justify-end space-x-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading
            ? "Saving..."
            : invoice
            ? "Update Invoice"
            : "Create Invoice"}
        </Button>
      </div>
    </form>
  );
}
