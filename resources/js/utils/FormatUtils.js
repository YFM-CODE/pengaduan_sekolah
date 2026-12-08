/**
 * Pure functions untuk pemformatan tampilan visual di sisi Frontend.
 * Backend mengembalikan data mentah; seluruh format label & tanggal dikelola di sini.
 */

const MONTH_ID = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

export function formatDate(dateInput) {
    if (!dateInput) {
        return '-';
    }
    const normalized = String(dateInput).replace(' ', 'T');
    const date = new Date(normalized);
    if (Number.isNaN(date.getTime())) {
        return String(dateInput);
    }
    const day = String(date.getDate()).padStart(2, '0');
    const month = MONTH_ID[date.getMonth()];
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
}

export function formatDateTime(dateInput) {
    if (!dateInput) {
        return '-';
    }
    const normalized = String(dateInput).replace(' ', 'T');
    const date = new Date(normalized);
    if (Number.isNaN(date.getTime())) {
        return String(dateInput);
    }
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${formatDate(dateInput)}, ${hours}:${minutes}`;
}

export function roleLabel(role) {
    switch (role) {
        case 'admin':
            return 'Administrator';
        case 'petugas':
            return 'Petugas Layanan';
        case 'pelapor':
            return 'Pelapor';
        default:
            return String(role || '-');
    }
}

export function statusLabel(status) {
    switch (status) {
        case 'Baru':
            return 'Baru';
        case 'Diproses':
            return 'Diproses';
        case 'Selesai':
            return 'Selesai';
        default:
            return String(status || '-');
    }
}

export function initials(name) {
    const clean = String(name || '').trim();
    if (!clean) {
        return '?';
    }
    const parts = clean.split(/\s+/);
    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }
    return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function truncateText(text, maxLength = 72) {
    const clean = String(text || '');
    if (clean.length <= maxLength) {
        return clean;
    }
    return `${clean.slice(0, maxLength).trimEnd()}...`;
}
