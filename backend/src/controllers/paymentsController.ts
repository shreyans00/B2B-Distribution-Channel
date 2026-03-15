import { Request, Response } from 'express';

export async function getRazorpayKey(req: Request, res: Response) {
  const keyId = process.env.RAZORPAY_KEY_ID || '';
  return res.json({ keyId });
}

export async function createRazorpayOrder(req: Request, res: Response) {
  const amount = Number(req.body?.amount);
  const currency = (req.body?.currency as string) || 'INR';
  if (!Number.isFinite(amount) || amount <= 0) return res.status(400).json({ error: 'Invalid amount' });

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    // Stubbed order when keys are missing (dev mode)
    return res.json({ id: `order_stub_${Date.now()}`, amount, currency, status: 'created', stub: true });
  }

  // For now, avoid adding dependency; call REST API
  try {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const resp = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Basic ${auth}` },
      body: JSON.stringify({ amount: Math.round(amount * 100), currency })
    } as any);
    const data = await resp.json();
    if (!resp.ok) return res.status(resp.status).json(data);
    return res.json(data);
  } catch (e: any) {
    return res.status(500).json({ error: 'Failed to create Razorpay order', details: e?.message });
  }
}


