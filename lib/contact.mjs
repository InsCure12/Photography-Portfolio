export const EMAIL = 'mahadiputra09@gmail.com';
export const INSTAGRAM = 'https://www.instagram.com/dipograph.bali/';
// International format, digits only
export const WHATSAPP = '6282145419561';

export const whatsappLink = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

export const bookingLink = (category) => whatsappLink(`Hi Adip, I’d like to book a photo shoot.${category ? ` Category: ${category}` : ''}`);
