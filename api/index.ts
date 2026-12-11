export default async function handler(req: any, res: any) {
  try {
    // Loaded here, not at module scope, so a boot error comes back as a message
    // instead of an empty FUNCTION_INVOCATION_FAILED.
    const { createApp } = await import('../server');
    const app = await createApp();
    return app(req, res);
  } catch (err: any) {
    console.error('API boot failed:', err);
    res.status(500).json({
      error: 'API boot failed',
      detail: String(err?.stack || err).slice(0, 900)
    });
  }
}
