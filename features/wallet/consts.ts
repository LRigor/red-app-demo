export function formatWalletAmountWithUnit(amount: number): string {
    return `${amount.toLocaleString()} IDR`;
}

export function formatIdrAmountWithUnit(amount: number): string {
    return formatWalletAmountWithUnit(amount);
}
