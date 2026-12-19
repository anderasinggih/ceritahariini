import { toWhatsappIntl } from '@/lib/format';

export interface WaTemplatePreset {
    id: 'formal' | 'santai' | 'islami' | 'pengingat_h1';
    label: string;
    body: string;
}

export const WA_TEMPLATE_PRESETS: WaTemplatePreset[] = [
    {
        id: 'formal',
        label: 'Formal',
        body: 'Halo {nama_tamu},\n\nDengan hormat kami mengundang Bapak/Ibu/Saudara/i untuk hadir di acara {judul_acara} pada {tanggal_acara}.\n\nInfo lengkap dan konfirmasi kehadiran dapat dibuka melalui tautan berikut:\n{link_undangan}\n\nTerima kasih atas doa dan kehadirannya.',
    },
    {
        id: 'santai',
        label: 'Santai',
        body: 'Halo {nama_tamu},\n\nKami mau ngundang kamu buat hadir di acara {judul_acara} tanggal {tanggal_acara}.\n\nCek jadwal, lokasi, dan konfirmasi hadir di sini ya:\n{link_undangan}\n\nDitunggu kehadirannya.',
    },
    {
        id: 'islami',
        label: 'Islami',
        body: 'Assalamualaikum {nama_tamu},\n\nTanpa mengurangi rasa hormat, izinkan kami mengundang untuk hadir dan memberikan doa restu pada acara {judul_acara} ({tanggal_acara}).\n\nDetail acara dan lokasi dapat dilihat di tautan berikut:\n{link_undangan}\n\nWassalamualaikum warahmatullahi wabarakatuh.',
    },
    {
        id: 'pengingat_h1',
        label: 'Pengingat H-1',
        body: 'Halo {nama_tamu},\n\nMengingatkan besok acara {judul_acara} ({tanggal_acara}).\n\nJangan lupa simpan tiket QR dan cek titik lokasi Maps di sini:\n{link_undangan}\n\nSampai jumpa di lokasi ya.',
    },
];

export function renderWaMessage(
    template: string,
    vars: {
        guestName: string;
        eventTitle: string;
        eventDateLabel: string;
        invitationUrl: string;
    },
): string {
    return template
        .replaceAll('{nama_tamu}', vars.guestName)
        .replaceAll('{guest_name}', vars.guestName)
        .replaceAll('{judul_acara}', vars.eventTitle)
        .replaceAll('{event_title}', vars.eventTitle)
        .replaceAll('{tanggal_acara}', vars.eventDateLabel || 'sesuai jadwal di undangan')
        .replaceAll('{link_undangan}', vars.invitationUrl)
        .replaceAll('{invitation_url}', vars.invitationUrl);
}

export function buildGuestWhatsappUrl(phone: string | null | undefined, message: string): string {
    const base = phone && phone.trim() !== '' ? `https://wa.me/${toWhatsappIntl(phone)}` : 'https://wa.me/';
    return `${base}?text=${encodeURIComponent(message)}`;
}
