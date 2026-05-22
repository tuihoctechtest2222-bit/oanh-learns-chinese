export async function POST(request) {
  try {
    const body = await request.json()
    const { type, text, imageBase64, mimeType } = body

    const apiKey = process.env.OPENROUTER_API_KEY
    if (!apiKey) {
      return Response.json({ error: 'OPENROUTER_API_KEY not set in Vercel environment variables' }, { status: 500 })
    }

    const systemPrompt = `You are a Chinese language expert helping Vietnamese learners.
Extract 6-10 important Chinese vocabulary words from the content provided.
Return ONLY pure JSON, no markdown, no backticks, no explanation:
{"vocab":[{"word":"汉字","pinyin":"pīn yīn","meaning_vi":"nghĩa tiếng Việt","example":"Short example sentence","difficulty":"easy"}]}
difficulty must be: easy, medium, or hard. Return ONLY the JSON object.`

    let messages = []

    if (type === 'text') {
      messages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Chinese text to analyze:\n"${text}"` }
      ]
    } else if (type === 'image') {
      messages = [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: [
            { type: 'text', text: 'This image contains Chinese text. Extract vocabulary words from it.' },
            { type: 'image_url', image_url: { url: `data:${mimeType};base64,${imageBase64}` } }
          ]
        }
      ]
    }

    // Use openrouter/free for text (auto-picks best free model)
    // Use a vision-capable free model for images
    const model = type === 'image'
      ? 'google/gemini-2.0-flash-exp:free'
      : 'openrouter/auto'

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://oanh-learns-chinese.vercel.app',
        'X-Title': 'Oanh Nguyen Learns Chinese',
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: 1000,
        temperature: 0.2,
      })
    })

    const data = await response.json()

    if (!response.ok) {
      const errMsg = data.error?.message || JSON.stringify(data.error) || 'OpenRouter error'
      return Response.json({ error: errMsg }, { status: 500 })
    }

    const raw = data.choices?.[0]?.message?.content || ''
    const clean = raw.replace(/```json|```/g, '').trim()

    // Try to extract JSON even if there's extra text
    const jsonMatch = clean.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return Response.json({ error: 'No JSON found in AI response' }, { status: 500 })
    }

    let parsed
    try {
      parsed = JSON.parse(jsonMatch[0])
    } catch {
      return Response.json({ error: 'Failed to parse AI response' }, { status: 500 })
    }

    return Response.json(parsed)
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 })
  }
}
