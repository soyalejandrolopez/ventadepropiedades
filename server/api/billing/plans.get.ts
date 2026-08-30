import { getPlans } from '../../utils/plans'
import { useEnv } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const env = useEnv(event)
  return { plans: getPlans(env) }
})
