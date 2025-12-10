import { useMemo, useState } from "react";
import "./App.css";
import { createThirdwebClient } from "thirdweb";
import { useFetchWithPayment } from "thirdweb/react";

const clientId = import.meta.env.VITE_THIRDWEB_CLIENT_ID || "";
const paidEndpoint = import.meta.env.VITE_PAID_ENDPOINT_URL || "https://api.basefm.site/paid-endpoint";
const maxPayment = import.meta.env.VITE_MAX_PAYMENT_VALUE ? BigInt(import.meta.env.VITE_MAX_PAYMENT_VALUE) : 5_000_000n;

const client = clientId ? createThirdwebClient({ clientId }) : null;

function PayButton() {
    const [result, setResult] = useState<string>("");
    const [error, setError] = useState<string>("");

    const { fetchWithPayment, isPending } = useFetchWithPayment(client!, {
        maxValue: maxPayment,
        parseAs: "json",
    });

    const handlePay = async () => {
        setError("");
        setResult("");
        try {
            const data = await fetchWithPayment(paidEndpoint);
            setResult(JSON.stringify(data));
        } catch (err) {
            const message = err instanceof Error ? err.message : "Payment failed";
            setError(message);
        }
    };

    return (
        <div className="card">
            <button onClick={handlePay} disabled={isPending} className="pay-btn">
                {isPending ? "Оплата..." : "Оплатить"}
            </button>
            <div className="meta">
                <span>Endpoint:</span>
                <code>{paidEndpoint}</code>
            </div>
            {result && (
                <div className="result success">
                    <strong>Ответ:</strong> {result}
                </div>
            )}
            {error && (
                <div className="result error">
                    <strong>Ошибка:</strong> {error}
                </div>
            )}
        </div>
    );
}

function App() {
    const missingClient = useMemo(() => !clientId, []);

    if (missingClient || !client) {
        return (
            <main className="layout">
                <header>
                    <h1>Thirdweb Payment Widget</h1>
                    <p>Укажите VITE_THIRDWEB_CLIENT_ID в .env</p>
                </header>
                <div className="card">
                    <p>Создайте файл .env и добавьте:</p>
                    <pre>
                        VITE_THIRDWEB_CLIENT_ID=your_client_id
                        {"\n"}
                        VITE_PAID_ENDPOINT_URL=https://api.basefm.site/paid-endpoint
                        {"\n"}
                        VITE_MAX_PAYMENT_VALUE=5000000
                    </pre>
                </div>
            </main>
        );
    }

    return (
        <main className="layout">
            <header>
                <h1>Thirdweb Payment Widget</h1>
                <p>Оплата через useFetchWithPayment()</p>
            </header>
            <PayButton />
        </main>
    );
}

export default App;
