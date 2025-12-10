// payments-widget/api/paid-endpoint.ts
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createThirdwebClient } from "thirdweb";
import { facilitator, settlePayment } from "thirdweb/x402";
import { arbitrumSepolia } from "thirdweb/chains";

const client = createThirdwebClient({
  // Хранить только в env на сервере!
  secretKey: process.env.THIRDWEB_SECRET_KEY || "",
});

const thirdwebX402Facilitator = facilitator({
  client,
  serverWalletAddress: process.env.SERVER_WALLET_ADDRESS || "",
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  const paymentData = req.headers["x-payment"];
  const paymentStr = typeof paymentData === "string" ? paymentData : undefined;

  const result = await settlePayment({
    resourceUrl: process.env.RESOURCE_URL || "https://api.example.com/premium-content",
    method: "POST",
    paymentData: paymentStr,
    network: arbitrumSepolia,              // можешь сменить сеть, если нужно
    price: process.env.PRICE_USD || "$0.01",
    facilitator: thirdwebX402Facilitator,
  });

  if (result.status === 200) {
    return res.status(200).json({ message: "Payment accepted", data: "premium content" });
  }

  // Пробрасываем код/заголовки, чтобы фронт понимал 402
  if (result.responseHeaders?.["www-authenticate"]) {
    res.setHeader("www-authenticate", result.responseHeaders["www-authenticate"]);
  }
  return res.status(result.status).json(result.responseBody);
}

