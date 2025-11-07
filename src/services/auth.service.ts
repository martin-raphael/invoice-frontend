import { apiClient } from '@/lib/api-client'

export interface User {
  id: string
  name: string
  email: string
  emailVerified: boolean
  role: string
  companyName?: string
  phone?: string
  address?: string
  imageUrl?: string
}

export interface AuthResponse {
  message: string
  user: User
  token: string
}

export interface RegisterData {
  name: string
  email: string
  password: string
  companyName?: string
  phone?: string
}

export interface LoginData {
  email: string
  password: string
}

export interface ForgotPasswordData {
  email: string
}

export interface ResetPasswordData {
  token: string
  password: string
}

export interface VerifyEmailData {
  token: string
}

class AuthService {
  private tokenKey = 'invoiceflow_token'
  private userKey = 'invoiceflow_user'

  // Store token and user in localStorage
  setAuth(token: string, user: User) {
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.tokenKey, token)
      localStorage.setItem(this.userKey, JSON.stringify(user))
    }
  }

  // Get stored token
  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(this.tokenKey)
    }
    return null
  }

  // Get stored user
  getUser(): User | null {
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem(this.userKey)
      return userStr ? JSON.parse(userStr) : null
    }
    return null
  }

  // Clear auth data
  clearAuth() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.tokenKey)
      localStorage.removeItem(this.userKey)
    }
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!this.getToken()
  }

  // API methods with proper error handling
  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/register', data)
    if (response.token && response.user) {
      this.setAuth(response.token, response.user)
    }
    return response
  }

  async login(data: LoginData): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/login', data)
    if (response.token && response.user) {
      this.setAuth(response.token, response.user)
    }
    return response
  }

  async verifyEmail(data: VerifyEmailData): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/verify-email', data)
    if (response.token && response.user) {
      this.setAuth(response.token, response.user)
    }
    return response
  }

  async forgotPassword(data: ForgotPasswordData): Promise<{ message: string }> {
    return apiClient.post<{ message: string }>('/auth/forgot-password', data)
  }

  async resetPassword(data: ResetPasswordData): Promise<{ message: string }> {
    return apiClient.post<{ message: string }>('/auth/reset-password', data)
  }

  async getCurrentUser(): Promise<{ user: User }> {
    return apiClient.get<{ user: User }>('/auth/me')
  }

  async updateProfile(data: Partial<User>): Promise<{ user: User }> {
    const response = await apiClient.put<{ user: User }>('/auth/profile', data)
    if (response.user) {
      const currentUser = this.getUser()
      if (currentUser) {
        this.setAuth(this.getToken()!, { ...currentUser, ...response.user })
      }
    }
    return response
  }

  async logout() {
    try {
      // Call logout endpoint if it exists
      await apiClient.post('/auth/logout')
    } catch (error) {
      // Ignore errors during logout
      console.log('Logout endpoint not available')
    } finally {
      this.clearAuth()
    }
  }
}

export const authService = new AuthService()