import {useEffect, useState} from 'react'
import {useAuth} from '../auth'

const isApiPath = (path) => typeof path === 'string' && path.startsWith('/api/')

/**
 * Resolves a private API file path into an object URL through the
 * authenticated client. Data URLs and plain URLs pass straight through, so
 * demo mode keeps rendering its base64 photos unchanged.
 */
export function useAuthedBlob(path) {
  const {api} = useAuth()
  const [url, setUrl] = useState(() => (isApiPath(path) ? '' : path || ''))

  useEffect(() => {
    if (!path) {
      setUrl('')
      return undefined
    }

    if (!isApiPath(path)) {
      setUrl(path)
      return undefined
    }

    let active = true
    let objectUrl = ''

    setUrl('')

    api
      .getBlob(path)
      .then((blob) => {
        if (!active) return
        objectUrl = URL.createObjectURL(blob)
        setUrl(objectUrl)
      })
      .catch(() => {
        if (active) setUrl('')
      })

    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [path, api])

  return url
}
