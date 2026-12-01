export default async function handler(req, res) {
    // Hanya izinkan metode POST
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    // Ambil API Key dari Environment Variable server (AMAN, tidak masuk Git)
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return res.status(500).json({ error: 'API Key belum dikonfigurasi di server' });
    }

    try {
        const { system_instruction, contents, generationConfig } = req.body;

        const response = await fetch(
            'https://googleapis.com',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-goog-api-key': apiKey
                },
                body: JSON.stringify({ system_instruction, contents, generationConfig })
            }
        );

        const data = await response.json();
        return res.status(response.status).json(data);
    } catch (error) {
        return res.status(500).json({ error: 'Gagal menghubungi Gemini API' });
    }
}
