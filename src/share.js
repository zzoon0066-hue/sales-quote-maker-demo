import { parseQuote, serializeQuote } from './storage.js'

const HASH_PREFIX = '#q='

function encode(text) {
  let binary = ''
  for (const byte of new TextEncoder().encode(text)) {
    binary += String.fromCharCode(byte)
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function decode(encoded) {
  const binary = atob(encoded.replace(/-/g, '+').replace(/_/g, '/'))
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
}

// 견적 내용은 서버로 전송되지 않는 # 뒤에 담는다. 암호화가 아니라 인코딩이다.
export const createShareUrl = (info, items) =>
  `${window.location.origin}/share${HASH_PREFIX}${encode(serializeQuote(info, items))}`

export function readSharedQuote(hash) {
  if (!hash.startsWith(HASH_PREFIX)) return null
  try {
    return parseQuote(JSON.parse(decode(hash.slice(HASH_PREFIX.length))))
  } catch {
    return null
  }
}
