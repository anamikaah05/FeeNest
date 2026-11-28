import { useState, useEffect, useCallback } from 'react'
import { getErrorMessage } from '@/utils/helpers'

// ─────────────────────────────────────────────────────────────
// useApi — generic hook for async data fetching.
//
// Usage:
//   const { data, isLoading, error, refetch } = useApi(
//     () => memberService.list({ page: 1 }),
//     [page]  // re-fetch when these dependencies change
//   )
// ─────────────────────────────────────────────────────────────

/**
 * @template T
 * @param {() => Promise<import('axios').AxiosResponse<T>>} fetchFn
 * @param {any[]} [deps=[]]  Dependency array — refetch triggers when these change
 * @param {{ immediate?: boolean }} [options]
 * @returns {{
 *   data: T | null,
 *   isLoading: boolean,
 *   error: string | null,
 *   refetch: () => void,
 * }}
 */
export function useApi(fetchFn, deps = [], { immediate = true } = {}) {
  const [data, setData]       = useState(null)
  const [isLoading, setIsLoading] = useState(immediate)
  const [error, setError]     = useState(null)

  const execute = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetchFn()
      // Support both response.data and plain data returns
      setData(response?.data ?? response)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => {
    if (immediate) {
      execute()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [execute])

  return { data, isLoading, error, refetch: execute }
}
