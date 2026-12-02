import {useCallback, useRef, useState} from 'react'
import {useDB} from '../store'

const REFUSED_MS = 2500

/**
 * Stage movement for the table selects and the Kanban board. The store owns
 * the server call, so this hook only tracks which rows are in flight and which
 * one the server refused, letting the UI revert instead of guessing.
 */
export function useStageMove() {
  const {moveApp} = useDB()
  const [busy, setBusy] = useState({})
  const [refused, setRefused] = useState('')
  const attempt = useRef(0)

  const move = useCallback(
    async (applicationId, stage) => {
      if (!applicationId || !stage) return false

      const token = attempt.current + 1
      attempt.current = token
      setBusy((current) => ({...current, [applicationId]: true}))

      try {
        const moved = await moveApp(applicationId, stage)

        if (!moved) {
          setRefused(applicationId)
          setTimeout(() => {
            if (attempt.current === token) setRefused('')
          }, REFUSED_MS)
        }

        return moved
      } finally {
        setBusy((current) => {
          const next = {...current}
          delete next[applicationId]
          return next
        })
      }
    },
    [moveApp],
  )

  const isBusy = useCallback((applicationId) => Boolean(busy[applicationId]), [busy])
  const isRefused = useCallback((applicationId) => refused === applicationId, [refused])

  return {move, isBusy, isRefused}
}
