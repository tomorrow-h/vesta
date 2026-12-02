/** Field errors returned by the backend (422 ValidationException). */
export function getFieldErrors(error) {
    return error?.data?.data?.errors ?? {}
}

/** First meaningful message from an API error. */
export function getErrorMessage(error, fallback = '') {
    const first = Object.values(getFieldErrors(error))[0]
    return first || error?.message || fallback
}
