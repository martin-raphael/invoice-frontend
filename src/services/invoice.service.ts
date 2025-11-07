import { apiClient, ApiError } from "@/lib/api-client";
import { Invoice, InvoiceItem, Client } from "@/types/invoice";

export interface CreateInvoiceData {
  clientId: string;
  issueDate: string;
  dueDate: string;
  currency?: string;
  taxRate?: number;
  discount?: number;
  notes?: string;
  terms?: string;
  paymentInstructions?: string;
  items: Omit<
    InvoiceItem,
    "id" | "total" | "taxAmount" | "discountAmount" | "netTotal"
  >[];
}

export interface UpdateInvoiceData extends Partial<CreateInvoiceData> {
  status?: Invoice["status"];
}

export interface InvoicesResponse {
  invoices: Invoice[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

class InvoiceService {
  async getInvoices(params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }): Promise<InvoicesResponse> {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.limit) queryParams.append("limit", params.limit.toString());
    if (params?.status) queryParams.append("status", params.status);
    if (params?.search) queryParams.append("search", params.search);

    const queryString = queryParams.toString();
    const endpoint = queryString ? `/invoices?${queryString}` : "/invoices";

    return apiClient.get<InvoicesResponse>(endpoint);
  }

  async getInvoice(id: string): Promise<{ invoice: Invoice }> {
    if (!id) {
      throw { message: "Invoice ID is required" } as ApiError;
    }
    return apiClient.get<{ invoice: Invoice }>(`/invoices/${id}`);
  }

  async createInvoice(
    data: CreateInvoiceData
  ): Promise<{ invoice: Invoice; message: string }> {
    // Validate required fields before sending
    if (!data.clientId || !data.issueDate || !data.dueDate) {
      throw {
        message: "Client, issue date, and due date are required",
        details: [],
      } as ApiError;
    }

    if (!data.items || data.items.length === 0) {
      throw {
        message: "At least one item is required",
        details: [],
      } as ApiError;
    }

    return apiClient.post<{ invoice: Invoice; message: string }>(
      "/invoices",
      data
    );
  }

  getInvoiceDownloadUrl(id: string): string {
    // ✅ Use the public getter method
    return `${apiClient.getBaseURL()}/invoices/${id}/pdf`;
  }
  async updateInvoice(
    id: string,
    data: UpdateInvoiceData
  ): Promise<{ invoice: Invoice; message: string }> {
    if (!id) {
      throw { message: "Invoice ID is required" } as ApiError;
    }
    return apiClient.put<{ invoice: Invoice; message: string }>(
      `/invoices/${id}`,
      data
    );
  }

  async deleteInvoice(id: string): Promise<{ message: string }> {
    if (!id) {
      throw { message: "Invoice ID is required" } as ApiError;
    }
    return apiClient.delete<{ message: string }>(`/invoices/${id}`);
  }

  async sendInvoice(
    id: string
  ): Promise<{ message: string; invoice?: Invoice }> {
    if (!id) {
      throw { message: "Invoice ID is required" } as ApiError;
    }
    return apiClient.post<{ message: string; invoice?: Invoice }>(
      `/invoices/${id}/send`
    );
  }

  async markAsPaid(
    id: string,
    data?: {
      paymentDate?: string;
      paymentMethod?: string;
      reference?: string;
      notes?: string;
    }
  ): Promise<{ invoice: Invoice; message: string }> {
    if (!id) {
      throw { message: "Invoice ID is required" } as ApiError;
    }
    return apiClient.post<{ invoice: Invoice; message: string }>(
      `/invoices/${id}/mark-paid`,
      data
    );
  }

  async duplicateInvoice(
    id: string
  ): Promise<{ invoice: Invoice; message: string }> {
    if (!id) {
      throw { message: "Invoice ID is required" } as ApiError;
    }
    return apiClient.post<{ invoice: Invoice; message: string }>(
      `/invoices/${id}/duplicate`
    );
  }

  // Client methods
  // Define the correct type inline here
  async getClients(params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }): Promise<{
    success: boolean; // Add success flag for completeness
    data: Client[]; // <--- CHANGE property name from 'clients' to 'data'
    pagination: {
      // <--- Ensure pagination is correct
      page: number;
      limit: number;
      totalCount: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
    };
  }> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.limit) queryParams.append("limit", params.limit.toString());
    if (params?.status) queryParams.append("status", params.status);
    if (params?.search) queryParams.append("search", params.search);

    const queryString = queryParams.toString();
    const endpoint = queryString ? `/clients?${queryString}` : "/clients"; // Update the generic type argument for apiClient.get

    return apiClient.get<{
      success: boolean;
      data: Client[];
      pagination: any;
    }>(endpoint); // Using 'any' for pagination inside generic to keep it simple
  }

  async getClient(id: string): Promise<{ client: Client }> {
    if (!id) {
      throw { message: "Client ID is required" } as ApiError;
    }
    return apiClient.get<{ client: Client }>(`/clients/${id}`);
  }

  async createClient(
    data: Partial<Client>
  ): Promise<{ client: Client; message: string }> {
    if (!data.name) {
      throw {
        message: "Client name is required",
        details: [],
      } as ApiError;
    }
    return apiClient.post<{ client: Client; message: string }>(
      "/clients",
      data
    );
  }

  async updateClient(
    id: string,
    data: Partial<Client>
  ): Promise<{ client: Client; message: string }> {
    if (!id) {
      throw { message: "Client ID is required" } as ApiError;
    }
    return apiClient.put<{ client: Client; message: string }>(
      `/clients/${id}`,
      data
    );
  }

  async deleteClient(id: string): Promise<{ message: string }> {
    if (!id) {
      throw { message: "Client ID is required" } as ApiError;
    }
    return apiClient.delete<{ message: string }>(`/clients/${id}`);
  }
}

export const invoiceService = new InvoiceService();
