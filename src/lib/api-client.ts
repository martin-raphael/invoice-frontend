import { apiConfig } from "./api-config";

export interface ApiError {
  message: string;
  details?: { msg: string; path?: string }[];
  status?: number;
}

class ApiClient {
  private baseURL: string;

  constructor() {
    this.baseURL = apiConfig.baseURL;
  }

  public getBaseURL(): string {
    return this.baseURL;
  }

  private getAuthHeaders(): HeadersInit {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("invoiceflow_token");
      return token ? { Authorization: `Bearer ${token}` } : {};
    }
    return {};
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;

    const config: RequestInit = {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...this.getAuthHeaders(),
        ...apiConfig.headers,
        ...(options.headers || {}),
      },
    };

    try {
      const response = await fetch(url, config);
      const text = await response.text();
      const data = text ? JSON.parse(text) : {};

      if (!response.ok) {
        // 🔹 Normalize details to always be an array of { msg }
        let details: { msg: string }[] = [];

        if (Array.isArray(data.details)) {
          details = data.details.map((d: any) => ({
            msg: d.msg || d.message || String(d),
            path: d.path,
          }));
        } else if (typeof data.details === "string") {
          details = [{ msg: data.details }];
        } else if (data.details && typeof data.details === "object") {
          details = [
            { msg: data.details.message || JSON.stringify(data.details) },
          ];
        }

        const message =
          details.length > 0
            ? details.map((d) => d.msg).join(", ")
            : data.error ||
              data.message ||
              `HTTP error! status: ${response.status}`;

        const error: ApiError = { message, details, status: response.status };

        if (response.status === 401 || response.status === 403) {
          if (typeof window !== "undefined") {
            localStorage.removeItem("invoiceflow_token");
            localStorage.removeItem("invoiceflow_user");
          }
          console.warn("Authentication failed, redirecting to login...");
        }

        throw error;
      }

      return data as T;
    } catch (error: any) {
      if (error.details !== undefined || error.message) {
        throw error;
      }

      console.error("Network error:", error);
      throw {
        message: "Network error occurred. Please check your connection.",
        details: [{ msg: error.message || "Network error" }],
        status: 0,
      } as ApiError;
    }
  }

  async get<T>(endpoint: string, headers?: HeadersInit): Promise<T> {
    return this.request<T>(endpoint, { method: "GET", headers });
  }

  async post<T, D = unknown>(
    endpoint: string,
    data?: D,
    headers?: HeadersInit
  ): Promise<T> {
    return this.request<T>(endpoint, {
      method: "POST",
      headers,
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T, D = unknown>(
    endpoint: string,
    data?: D,
    headers?: HeadersInit
  ): Promise<T> {
    return this.request<T>(endpoint, {
      method: "PUT",
      headers,
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async patch<T, D = unknown>(
    endpoint: string,
    data?: D,
    headers?: HeadersInit
  ): Promise<T> {
    return this.request<T>(endpoint, {
      method: "PATCH",
      headers,
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string, headers?: HeadersInit): Promise<T> {
    return this.request<T>(endpoint, { method: "DELETE", headers });
  }

  async upload<T>(
    endpoint: string,
    formData: FormData,
    headers?: HeadersInit
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;

    const config: RequestInit = {
      method: "POST",
      headers: {
        ...this.getAuthHeaders(),
        ...apiConfig.headers,
        ...(headers || {}),
      },
      body: formData,
    };

    delete (config.headers as any)["Content-Type"];

    try {
      const response = await fetch(url, config);
      const text = await response.text();
      const data = text ? JSON.parse(text) : {};

      if (!response.ok) {
        const error: ApiError = {
          message:
            data.error ||
            data.message ||
            `Upload failed with status: ${response.status}`,
          details: Array.isArray(data.details)
            ? data.details
            : [{ msg: "Upload error" }],
          status: response.status,
        };
        throw error;
      }

      return data as T;
    } catch (error: any) {
      if (error.details !== undefined || error.message) throw error;
      throw {
        message: "Upload failed. Please check your connection.",
        details: [{ msg: error.message || "Network error" }],
        status: 0,
      } as ApiError;
    }
  }
}

export const apiClient = new ApiClient();
