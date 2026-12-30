export const lienWhatsapp = (numero: string, message?: string) => `https://wa.me/${numero.replace(/\D/g, '')}${message ? `?text=${encodeURIComponent(message)}` : ''}`
