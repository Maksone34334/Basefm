import styles from "./Page.module.css";

export const PaymentLink = () => {
    const paymentUrl = import.meta.env.VITE_PAYMENT_WIDGET_URL;

    if (!paymentUrl) return null;

    return (
        <a class={styles.pay_button} href={paymentUrl} target="_blank" rel="noreferrer">
            Support / Pay
        </a>
    );
};

