import { useCallback, useState } from 'react'
import { getErrorMessage, getFieldErrors } from '../utils/apiError.js'

/**
 * Track busy / success / error state of one async action (save, delete...).
 * `run(fn, successMessage)` resolves to true when the action succeeded.
 */
export default function useAsyncAction() {
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')
    const [fieldErrors, setFieldErrors] = useState({})
    const [success, setSuccess] = useState('')

    const reset = useCallback(() => {
        setError('')
        setFieldErrors({})
        setSuccess('')
    }, [])

    const run = useCallback(async (action, successMessage = '') => {
        setBusy(true)
        setError('')
        setFieldErrors({})
        setSuccess('')
        try {
            await action()
            setSuccess(successMessage)
            return true
        } catch (e) {
            setError(getErrorMessage(e))
            setFieldErrors(getFieldErrors(e))
            return false
        } finally {
            setBusy(false)
        }
    }, [])

    return { run, busy, error, fieldErrors, success, reset, setError }
}
