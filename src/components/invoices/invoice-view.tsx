"use client";

import { useState, useEffect } from "react";
import { Invoice } from "@/types/invoice";
import { invoiceService } from "@/services/invoice.service";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Download,
  Send,
  Edit,
  Printer,
  Copy,
  CheckCircle,
  Calendar,
  User,
  Building,
} from "lucide-react";

interface InvoiceViewProps {
  invoiceId: string;
  onEdit?: (invoice: Invoice) => void;
}

const statusColors = {
  draft: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
  sent: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  viewed:
    "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  partial:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  paid: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  overdue: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  cancelled: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
  refunded:
    "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
};

export function InvoiceView({ invoiceId, onEdit }: InvoiceViewProps) {
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadInvoice();
  }, [invoiceId]);

  const loadInvoice = async () => {
    try {
      const response = await invoiceService.getInvoice(invoiceId);
      setInvoice(response.invoice);
    } catch (error) {
      console.error("Failed to load invoice:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number, currency: string = "USD") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleSendInvoice = async () => {
    if (!invoice) return;
    try {
      await invoiceService.sendInvoice(invoice.id);
      // Show success message or refresh
    } catch (error) {
      console.error("Failed to send invoice:", error);
    }
  };

  const handleMarkAsPaid = async () => {
    if (!invoice) return;
    try {
      const response = await invoiceService.markAsPaid(invoice.id);
      setInvoice(response.invoice);
    } catch (error) {
      console.error("Failed to mark as paid:", error);
    }
  };
  const handlePrint = () => {
    // A simple way to print the entire page/component area in a client-side app.
    // For production use, you might use a dedicated library or hide unnecessary UI elements first.
    window.print();
  };

  const handleDownload = async () => {
    if (!invoice) return; // Typically, the backend provides a dedicated route for downloading a PDF. // This function calls that route and handles the file response.

    try {
      // 1. Assuming a service method exists for downloading/exporting
      //    We will mock the direct URL access for now, but a proper solution
      //    would involve calling an API method that handles headers/auth.

      // Since the API client isn't set up for blob/file downloads directly:
      const downloadUrl = `${invoiceService.getInvoiceDownloadUrl(invoice.id)}`;

      // Robust (Auth-compatible) Download:
      const response = await fetch(downloadUrl, {
        headers: {
          // Re-use your API client's authentication logic (if needed)
          Authorization: `Bearer ${localStorage.getItem("invoiceflow_token")}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text(); 
        console.error("Server responded with error:", errorText); // Check this log!
        throw new Error("Failed to generate or download invoice file.");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      // Use the invoice number for the file name
      link.setAttribute(
        "download",
        `${invoice.invoiceNumber}_${formatDate(invoice.issueDate).replace(
          / /g,
          "_"
        )}.pdf`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to download invoice:", error); // Provide user feedback
      alert("Failed to download invoice. Please try again.");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400">Invoice not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {invoice.invoiceNumber}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Created on {formatDate(invoice.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrint} // <--- ATTACHED
          >
            <Printer className="h-4 w-4 mr-2" /> Print
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownload} // <--- ATTACHED
          >
             <Download className="h-4 w-4 mr-2" />
            Download 
          </Button>
          <Button variant="outline" size="sm" onClick={handleSendInvoice}>
            <Send className="h-4 w-4 mr-2" />
            Send
          </Button>
          <Button variant="outline" size="sm" onClick={() => onEdit?.(invoice)}>
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
          {invoice.status !== "paid" && (
            <Button variant="outline" size="sm" onClick={handleMarkAsPaid}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Mark Paid
            </Button>
          )}
        </div>
      </div>

      {/* Status and Info */}
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center space-x-4">
            <Badge className={statusColors[invoice.status]}>
              {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
            </Badge>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Due: {formatDate(invoice.dueDate)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {formatCurrency(invoice.grandTotal, invoice.currency)}
            </div>
            {invoice.balanceDue > 0 && (
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Balance: {formatCurrency(invoice.balanceDue, invoice.currency)}
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Client and Company Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* From */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            From
          </h3>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <User className="h-4 w-4 text-gray-400" />
              <span className="font-medium">{invoice.user.name}</span>
            </div>
            {invoice.user.companyName && (
              <p className="font-medium text-gray-600 dark:text-gray-400">
                {invoice.user.companyName}
              </p>
            )}
            <p className="text-gray-600 dark:text-gray-400">
              {invoice.user.address && (
                <>
                  {invoice.user.address}
                  <br />
                </>
              )}
              {invoice.user.city && <>{invoice.user.city}, </>}
              {invoice.user.state} {invoice.user.postalCode}
              <br />
              {invoice.user.country}
            </p>
            {invoice.user.email && (
              <p className="text-gray-600 dark:text-gray-400">
                Email: {invoice.client.email}
              </p>
            )}
            {invoice.user.phone && (
              <p className="text-gray-600 dark:text-gray-400">
                Phone: {invoice.client.phone}
              </p>
            )}
          </div>
        </Card>

        {/* To */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Bill To
          </h3>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <User className="h-4 w-4 text-gray-400" />
              <span className="font-medium">{invoice.client.name}</span>
            </div>
            {invoice.client.companyName && (
              <p className="font-medium text-gray-600 dark:text-gray-400">
                {invoice.client.companyName}
              </p>
            )}
            <p className="text-gray-600 dark:text-gray-400">
              {invoice.client.address && (
                <>
                  {invoice.client.address}
                  <br />
                </>
              )}
              {invoice.client.city && <>{invoice.client.city}, </>}
              {invoice.client.state} {invoice.client.postalCode}
              <br />
              {invoice.client.country}
            </p>
            {invoice.client.email && (
              <p className="text-gray-600 dark:text-gray-400">
                Email: {invoice.client.email}
              </p>
            )}
            {invoice.client.phone && (
              <p className="text-gray-600 dark:text-gray-400">
                Phone: {invoice.client.phone}
              </p>
            )}
          </div>
        </Card>
      </div>

      {/* Invoice Items */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Items
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-900 dark:text-white">
                  Description
                </th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-900 dark:text-white">
                  Qty
                </th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-900 dark:text-white">
                  Unit Price
                </th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-900 dark:text-white">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {invoice.items.map((item, index) => (
                <tr key={item.id}>
                  <td className="py-3 px-4">
                    <div className="font-medium text-gray-900 dark:text-white">
                      {item.description}
                    </div>
                    {(item.taxRate > 0 || item.discount > 0) && (
                      <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {item.taxRate > 0 && `Tax: ${item.taxRate}%`}
                        {item.taxRate > 0 && item.discount > 0 && " • "}
                        {item.discount > 0 && `Discount: ${item.discount}%`}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right text-gray-900 dark:text-white">
                    {item.quantity}
                  </td>
                  <td className="py-3 px-4 text-right text-gray-900 dark:text-white">
                    {formatCurrency(item.unitPrice, invoice.currency)}
                  </td>
                  <td className="py-3 px-4 text-right text-gray-900 dark:text-white font-medium">
                    {formatCurrency(item.netTotal, invoice.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="mt-6 border-t border-gray-200 dark:border-gray-700 pt-6">
          <div className="max-w-xs ml-auto space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">
                Subtotal:
              </span>
              <span className="font-medium">
                {formatCurrency(invoice.subtotal, invoice.currency)}
              </span>
            </div>

            {invoice.discountAmount > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  Discount:
                </span>
                <span className="font-medium text-red-600">
                  -{formatCurrency(invoice.discountAmount, invoice.currency)}
                </span>
              </div>
            )}

            {invoice.taxAmount > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Tax:</span>
                <span className="font-medium">
                  {formatCurrency(invoice.taxAmount, invoice.currency)}
                </span>
              </div>
            )}

            <div className="flex justify-between border-t border-gray-200 dark:border-gray-700 pt-2">
              <span className="text-lg font-semibold text-gray-900 dark:text-white">
                Total:
              </span>
              <span className="text-lg font-bold text-primary-600">
                {formatCurrency(invoice.grandTotal, invoice.currency)}
              </span>
            </div>

            {invoice.amountPaid > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  Amount Paid:
                </span>
                <span className="font-medium text-green-600">
                  {formatCurrency(invoice.amountPaid, invoice.currency)}
                </span>
              </div>
            )}

            {invoice.balanceDue > 0 && (
              <div className="flex justify-between border-t border-gray-200 dark:border-gray-700 pt-2">
                <span className="font-semibold text-gray-900 dark:text-white">
                  Balance Due:
                </span>
                <span className="font-bold text-red-600">
                  {formatCurrency(invoice.balanceDue, invoice.currency)}
                </span>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Notes and Terms */}
      {(invoice.notes || invoice.terms) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {invoice.notes && (
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Notes
              </h3>
              <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                {invoice.notes}
              </p>
            </Card>
          )}

          {invoice.terms && (
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Terms & Conditions
              </h3>
              <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                {invoice.terms}
              </p>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
