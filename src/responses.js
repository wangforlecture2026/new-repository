export const model = 'gpt-5-mini'

function explainFailure(status, code) {
  if (status === 401) return 'API 키 인증에 실패했습니다. 키가 올바르고 유효한지 확인하세요.'
  if (status === 403 || status === 404) return 'API 키의 프로젝트 권한과 모델 접근 권한을 확인하세요.'
  if (status === 429 && code === 'insufficient_quota') return 'API 사용 한도를 초과했습니다. 크레딧과 결제 설정을 확인하세요.'
  if (status === 429) return '요청 한도를 초과했습니다. 잠시 후 다시 전송하세요.'
  if (code === 'context_length_exceeded') return '대화가 너무 깁니다. 대화를 초기화하거나 메시지를 줄여 주세요.'
  if (status >= 500) return 'OpenAI 서버에 문제가 발생했습니다. 잠시 후 다시 전송하세요.'
  return `OpenAI가 요청을 처리하지 못했습니다 (HTTP ${status}).`
}

export async function requestReply(apiKey, input) {
  let response
  try {
    response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ model, input, store: false }),
      signal: AbortSignal.timeout(120_000),
    })
  } catch (error) {
    if (error.name === 'TimeoutError') throw new Error('응답 시간이 초과되었습니다. 다시 전송하세요.')
    throw new Error('API에 접속할 수 없습니다. 인터넷 연결과 브라우저의 요청 차단 설정을 확인하세요.')
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(explainFailure(response.status, data?.error?.code))
  if (data?.status !== 'completed' || !Array.isArray(data.output)) {
    throw new Error('OpenAI가 답변을 완료하지 못했습니다. 다시 전송하세요.')
  }

  const reply = data.output
    .filter((item) => item.type === 'message' && item.role === 'assistant')
    .flatMap((item) => item.content)
    .map((part) => part.type === 'output_text' ? part.text : part.refusal)
    .filter(Boolean)
    .join('\n')
    .trim()

  if (!reply) throw new Error('표시할 답변이 없습니다. 메시지를 바꿔 다시 전송하세요.')
  return reply
}
