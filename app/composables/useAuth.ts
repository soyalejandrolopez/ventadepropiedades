export interface MeUser {
  id: string
  email: string
  name: string
  agencyName: string
  phone: string | null
  plan: string
  planStatus: string
  planActivatedAt: string | null
  planExpiresAt: string | null
  createdAt: string
}

interface AuthState {
  user: MeUser | null
  loaded: boolean
}

export function useAuth() {
  const state = useState<AuthState>('auth', () => ({ user: null, loaded: false }))

  async function load(): Promise<MeUser | null> {
    try {
      const res = await $fetch<{ user: MeUser | null }>('/api/auth/me')
      state.value.user = res.user
      return res.user
    } catch {
      state.value.user = null
      return null
    } finally {
      state.value.loaded = true
    }
  }

  async function ensure(redirect = true): Promise<MeUser | null> {
    if (!state.value.loaded) await load()
    if (!state.value.user && redirect && import.meta.client) {
      await navigateTo('/login')
    }
    return state.value.user
  }

  async function logout() {
    try { await $fetch('/api/auth/logout', { method: 'POST' }) } catch { /* noop */ }
    state.value.user = null
    await navigateTo('/')
  }

  return { state, load, ensure, logout }
}
