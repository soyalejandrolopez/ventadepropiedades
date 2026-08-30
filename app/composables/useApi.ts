export function useApi() {
  return {
    async get<T = any>(url: string, query?: Record<string, any>): Promise<T> {
      return $fetch(url, { query }) as Promise<T>
    },
    async post<T = any>(url: string, body?: any): Promise<T> {
      return $fetch(url, { method: 'POST', body }) as Promise<T>
    },
    async put<T = any>(url: string, body?: any): Promise<T> {
      return $fetch(url, { method: 'PUT', body }) as Promise<T>
    },
    async patch<T = any>(url: string, body?: any): Promise<T> {
      return $fetch(url, { method: 'PATCH', body }) as Promise<T>
    },
    async del<T = any>(url: string): Promise<T> {
      return $fetch(url, { method: 'DELETE' }) as Promise<T>
    },
  }
}

export function apiErrorMessage(err: any): string {
  const status = err?.response?._data?.statusMessage ?? err?.statusMessage ?? err?.data?.statusMessage
  return status || 'Ocurrió un error inesperado.'
}
