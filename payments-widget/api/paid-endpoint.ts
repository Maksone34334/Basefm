// Simple serverless paid endpoint for Vercel.
// Expected usage: the client (thirdweb hook) calls this URL.
// If request contains header X-Payment-Token that matches PAID_ENDPOINT_SECRET,
// respond 200; otherwise respond 402 Payment Required.

import type { VercelRequest, VercelResponse } from "@vercel/node";

const SECRET = process.env.PAID_ENDPOINT_SECRET || "";

export default function handler(req: VercelRequest, res: VercelResponse) {
    // Allow only POST for payments
    if (req.method !== "POST") {
        return res.status(405).json({ message: "Method Not Allowed" });
    }

    const token = req.headers["x-payment-token"];
    const matches = typeof token === "string" && SECRET && token === SECRET;

    if (!matches) {
        return res.status(402).json({ message: "Payment Required" });
    }

    // Here you would perform your paid action.
    return res.status(200).json({ message: "Payment accepted", ts: Date.now() });
}

