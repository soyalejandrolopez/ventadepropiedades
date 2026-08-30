export default defineNuxtRouteMiddleware(async (to) => {
  if (!import.meta.client) return
  const { ensure } = useAuth()
  const user = await ensure(false)
  if (!user) {
    return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
  }
})
