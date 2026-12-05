import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { buildVCard, VCardContact } from '../utils/vcard';

interface ContactQRCodeProps {
  contact: VCardContact;
  /** QR size in px, excluding the 4px white frame on each side. */
  size?: number;
  className?: string;
}

/** QR code that opens "Add contact" when scanned with a phone camera. */
const ContactQRCode: React.FC<ContactQRCodeProps> = ({ contact, size = 72, className = '' }) => (
  // White frame provides the quiet zone scanners need on the coloured card.
  <div className={`inline-block bg-white p-1 rounded-md shadow-sm ${className}`}>
    <QRCodeSVG value={buildVCard(contact)} size={size} level="L" marginSize={0} />
  </div>
);

export default ContactQRCode;
