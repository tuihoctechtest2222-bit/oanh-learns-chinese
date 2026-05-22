export async function GET() {
  const apiKey = process.env.OPENROUTER_API_KEY

  if (!apiKey) {
    return Response.json({ 
      status: 'ERROR',
      message: 'OPENROUTER_API_KEY is not set in environment variables'
    })
  }

  // Test the key with a tiny request
  try {
    const response = await fetch('https://openrouter.ai/api/v1/auth/key', {
      headers: { 'Authorization': `Bearer ${apiKey}` }
    })
    const data = await response.json()

    if (response.ok) {
      return Response.json({ 
        status: 'OK',
        message: 'API key is valid and working!',
        label: data.data?.label || 'Key found',
        usage: data.data?.usage || 0,
        limit: data.data?.limit || 'unlimited'
      })
    } else {
      return Response.json({ 
        status: 'INVALID',
        message: 'API key is invalid or expired',
        detail: data
      })
    }
  } catch (err) {
    return Response.json({ status: 'ERROR', message: err.message })
  }
}
