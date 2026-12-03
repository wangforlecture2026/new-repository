import './style.css'
import { model, requestReply } from './responses.js'

const apiKey = import.meta.env.VITE_OPENAI_API_KEY?.trim()
const form = document.querySelector('#composer')
const input = document.querySelector('#message')
const send = document.querySelector('#send')
const reset = document.querySelector('#reset')
const status = document.querySelector('#api-status')
const notice = document.querySelector('#notice')
const messages = document.querySelector('#messages')
const empty = document.querySelector('#empty')
const history = []
let pending = false

document.querySelector('#model').textContent = model
status.textContent = apiKey ? '연결 미확인' : '키 미설정'
if (!apiKey) showNotice('.env.local에 API 키를 입력한 뒤 개발 서버를 재시작하세요.')

function showNotice(text) {
  notice.textContent = text
  notice.hidden = !text
}

function updateControls() {
  send.disabled = !apiKey || pending || !input.value.trim()
  input.readOnly = pending
  reset.disabled = pending || (history.length === 0 && !input.value)
  send.textContent = pending ? '응답 대기 중…' : '전송'
}

function appendMessage(role, text) {
  const entry = document.createElement('article')
  const label = document.createElement('h2')
  const content = document.createElement('p')
  entry.className = `message ${role}`
  label.textContent = role === 'user' ? '나' : '챗봇'
  content.textContent = text
  entry.append(label, content)
  messages.append(entry)
  empty.hidden = true
  entry.scrollIntoView({ block: 'nearest' })
  return entry
}

input.addEventListener('input', updateControls)

form.addEventListener('submit', async (event) => {
  event.preventDefault()
  const content = input.value.trim()
  if (!apiKey || pending || !content) return

  const user = { role: 'user', content }
  pending = true
  input.value = ''
  const entry = appendMessage(user.role, user.content)
  status.textContent = '요청 중'
  showNotice('답변을 기다리는 중입니다.')
  updateControls()

  try {
    const reply = await requestReply(apiKey, [...history, user])
    history.push(user, { role: 'assistant', content: reply })
    appendMessage('assistant', reply)
    status.textContent = '요청 성공'
    showNotice('')
  } catch (error) {
    entry.remove()
    empty.hidden = history.length > 0
    input.value = content
    status.textContent = '요청 실패'
    showNotice(error.message)
  } finally {
    pending = false
    updateControls()
    input.focus()
  }
})

reset.addEventListener('click', () => {
  history.length = 0
  messages.replaceChildren()
  empty.hidden = false
  input.value = ''
  updateControls()
  input.focus()
})
