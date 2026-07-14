import { useCallback, useEffect, useState } from 'react'

// A tiny helper every API call goes through.
// Give it a function that fetches data, it gives you back:
//   data    → the result (null while loading or on error)
//   loading → true while the request is running (show the spinner)
//   error   → error message string if the request failed (show error box)
//   refetch → call this to run the request again (Retry button, after saving)
export function useAsync(fn) {
  const [state, setState] = useState({ data: null, loading: true, error: null })

  const run = useCallback(async () => {
    // going into "loading" mode, clear any old error
    setState((s) => ({ ...s, loading: true, error: null }))
    try {
      const data = await fn()
      setState({ data, loading: false, error: null })
    } catch (e) {
      // request failed — keep the message so the UI can show it
      setState({ data: null, loading: false, error: e.message || 'Something went wrong' })
    }
  }, [fn])

  // run once automatically when the component first mounts
  useEffect(() => { run() }, [run])

  return { ...state, refetch: run }
}
