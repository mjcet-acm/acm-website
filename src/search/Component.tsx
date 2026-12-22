'use client'
import React, { useState, useEffect } from 'react'
import { useDebounce } from '@/utilities/useDebounce'
import { useRouter } from 'next/navigation'

import styles from './Component.module.css'

// Updates the results as the visitor types; the query lives in the URL so results can be shared.
export const Search: React.FC<{ initialQuery?: string }> = ({ initialQuery = '' }) => {
  const [value, setValue] = useState(initialQuery)
  const router = useRouter()

  const debouncedValue = useDebounce(value)

  useEffect(() => {
    if (debouncedValue === initialQuery) return
    router.replace(`/search${debouncedValue ? `?q=${encodeURIComponent(debouncedValue)}` : ''}`)
  }, [debouncedValue, initialQuery, router])

  return (
    // Without JavaScript the form still submits as a normal GET to /search.
    <form
      action="/search"
      role="search"
      className={styles.form}
      onSubmit={(e) => {
        e.preventDefault()
      }}
    >
      <label htmlFor="search" className="sr-only">
        Search events and posts
      </label>
      <input
        id="search"
        type="search"
        name="q"
        className={styles.input}
        value={value}
        onChange={(event) => {
          setValue(event.target.value)
        }}
        placeholder="Search events and posts…"
        autoComplete="off"
      />
      <button type="submit" className="sr-only">
        Search
      </button>
    </form>
  )
}
