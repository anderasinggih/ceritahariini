export interface QrisTlvItem {
    tag: string;
    value: string;
}

export interface QrisSummary {
    merchantName: string;
    merchantCity: string;
    pointOfInitiation: string;
}

export function qrisCrc16(payload: string): string {
    let crc = 0xffff;
    for (let i = 0; i < payload.length; i++) {
        crc ^= payload.charCodeAt(i) << 8;
        for (let bit = 0; bit < 8; bit++) {
            if ((crc & 0x8000) !== 0) {
                crc = ((crc << 1) ^ 0x1021) & 0xffff;
            } else {
                crc = (crc << 1) & 0xffff;
            }
        }
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function parseQrisTlv(payload: string): QrisTlvItem[] {
    const trimmed = payload.trim();
    const items: QrisTlvItem[] = [];
    let index = 0;

    while (index < trimmed.length) {
        if (index + 4 > trimmed.length) {
            throw new Error('Struktur TLV QRIS tidak lengkap.');
        }
        const tag = trimmed.slice(index, index + 2);
        const lenStr = trimmed.slice(index + 2, index + 4);
        if (!/^[0-9]{2}$/.test(lenStr)) {
            throw new Error(`Panjang tag QRIS ${tag} tidak valid.`);
        }
        const length = parseInt(lenStr, 10);
        const valueStart = index + 4;
        const valueEnd = valueStart + length;
        if (valueEnd > trimmed.length) {
            throw new Error(`Isi tag QRIS ${tag} terpotong.`);
        }
        items.push({ tag, value: trimmed.slice(valueStart, valueEnd) });
        index = valueEnd;
    }

    return items;
}

export function validateStaticQris(payload: string): QrisSummary {
    const trimmed = payload.trim();
    if (trimmed.length < 30) {
        throw new Error('Payload QRIS Statis terlalu pendek.');
    }
    const items = parseQrisTlv(trimmed);
    const map = new Map(items.map((item) => [item.tag, item.value]));

    if (map.get('00') !== '01') {
        throw new Error('Payload bukan format EMVCo QRIS yang sah.');
    }
    if (map.get('53') !== '360' || map.get('58') !== 'ID') {
        throw new Error('QRIS harus bermata uang IDR (360) dan negara ID.');
    }
    const crc = map.get('63');
    if (!crc || crc.length !== 4) {
        throw new Error('Checksum CRC16 (Tag 63) tidak ditemukan pada QRIS.');
    }
    const expected = qrisCrc16(trimmed.slice(0, -4));
    if (expected !== crc.toUpperCase()) {
        throw new Error('Checksum CRC16 QRIS Statis tidak cocok.');
    }

    return {
        merchantName: map.get('59') || 'Merchant',
        merchantCity: map.get('60') || 'Indonesia',
        pointOfInitiation: map.get('01') || '11',
    };
}

export function convertStaticToDynamicQris(staticPayload: string, amountIdr: number): string {
    if (!Number.isInteger(amountIdr) || amountIdr <= 0) {
        throw new Error('Nominal transaksi QRIS harus bilangan bulat positif.');
    }
    validateStaticQris(staticPayload);

    const items = parseQrisTlv(staticPayload).filter((item) => item.tag !== '54' && item.tag !== '63');
    const amountStr = String(amountIdr);
    const rebuilt: QrisTlvItem[] = [];
    let insertedAmount = false;

    for (const item of items) {
        if (item.tag === '01') {
            rebuilt.push({ tag: '01', value: '12' });
            continue;
        }
        if (!insertedAmount && Number(item.tag) > 54) {
            rebuilt.push({ tag: '54', value: amountStr });
            insertedAmount = true;
        }
        rebuilt.push(item);
    }

    if (!insertedAmount) {
        rebuilt.push({ tag: '54', value: amountStr });
    }

    const body = rebuilt
        .map((item) => `${item.tag}${String(item.value.length).padStart(2, '0')}${item.value}`)
        .join('') + '6304';

    return body + qrisCrc16(body);
}
