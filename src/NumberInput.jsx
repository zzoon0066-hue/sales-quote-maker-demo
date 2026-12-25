import { useLayoutEffect, useRef } from 'react'
import { formatNumber } from './quote.js'

const countDigits = (text) => text.replace(/\D/g, '').length

// 입력 중에도 천 단위 쉼표를 표시하고, 쉼표가 생겨도 커서 위치를 유지한다.
export default function NumberInput({ value, onChange, maxDigits, ...props }) {
  const inputRef = useRef(null)
  const digitsBeforeCaret = useRef(null)
  const text = value === null ? '' : formatNumber(value)

  useLayoutEffect(() => {
    if (digitsBeforeCaret.current === null) return
    let position = 0
    let remaining = digitsBeforeCaret.current
    while (remaining > 0 && position < text.length) {
      if (/\d/.test(text[position])) remaining -= 1
      position += 1
    }
    inputRef.current.setSelectionRange(position, position)
    digitsBeforeCaret.current = null
  })

  function handleChange(event) {
    const { value: raw, selectionStart } = event.target
    const digits = raw.replace(/\D/g, '').slice(0, maxDigits)
    digitsBeforeCaret.current = countDigits(raw.slice(0, selectionStart))
    onChange(digits === '' ? null : Number(digits))
  }

  return (
    <input
      {...props}
      ref={inputRef}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      value={text}
      onChange={handleChange}
    />
  )
}
