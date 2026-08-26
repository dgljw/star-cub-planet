// 星崽星球 · AI 聊天代理（Vercel Serverless，密钥仅存于环境变量）
export default async function handler (req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  let messages = [];
  try {
    messages = (req.body && req.body.messages) || [];
  } catch (e) {
    messages = [];
  }
  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: 'Bad Request' });
    return;
  }

  // 清洗输入，限制长度与条数
  const clean = messages.slice(0, 14).map(function (m) {
    const role = m && m.role === 'system' ? 'system' : (m && m.role === 'assistant' ? 'assistant' : 'user');
    return { role: role, content: String((m && m.content) || '').slice(0, 600) };
  });

  const key = process.env.DEEPSEEK_API_KEY;
  if (!key) {
    res.status(500).json({ error: 'AI 服务未配置' });
    return;
  }

  try {
    const r = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + key
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: clean,
        max_tokens: 400,
        temperature: 0.85
      })
    });
    const data = await r.json();
    const text = (data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
    res.status(200).json({ reply: text || '（星崽眨了眨眼，暂时没有想好怎么回答…）' });
  } catch (e) {
    res.status(502).json({ error: 'AI 服务暂时不可用' });
  }
}
