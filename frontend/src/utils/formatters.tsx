export function formatNumber(value: number): string {
    const num = Number(value);
    if (isNaN(num)) return "0";
    const integer = Math.floor(Math.abs(num)).toString();
    const formatted = integer.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return num < 0 ? `-${formatted}` : formatted;
}

export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(amount);
}

export function getTypeLabel(type: 'income' | 'expense'): string {
    return type === 'income' ? 'i' : 'e';
}

export function formatTypeBadge(type: 'income' | 'expense'): string {
    return type === 'income' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700';
}

export function getTypeCircle(type: 'income' | 'expense'): React.ReactNode {
    const isIncome = type === 'income';
    return (
        <span
            className={`flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold ${
                isIncome ? 'bg-green-100' : 'bg-red-100'
            }`}
        >
            {isIncome ? 'i' : 'e'}
        </span>
    );
}

export function parseTags(tags: string): string[] {
    return tags
        .split(/\s*,\s*/)
        .map(t => t.trim())
        .filter(t => t.length > 0);
}

export function formatDate(dateString: string): string {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "N/A";
    return date.toISOString().split('T')[0];
}

export function formatDateTime(dateString: string | null | undefined): string {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "N/A";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}
