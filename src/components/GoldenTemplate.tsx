import React from 'react';
import { API_URL } from '../config/api';
import ContactQRCode from './ContactQRCode';
import { useLanguage } from './layout/Navbar';
import { useLocationNames } from '../hooks/useLocationNames';
import { LocationLevel } from '../services/locationService';

interface Member {
  id: number;
  memberCode: string;
  profilePicture?: string;
  fullName: string;
  jobDescription: string;
  mobile: string;
  mobileAreaCode?: string | null;
  altMobile?: string | null;
  altMobileAreaCode?: string | null;
  email?: string | null;
  bloodGroup?: string;
  address: string;
  country?: string;
  state?: string;
  district?: string | null;
  taluk?: string | null;
  village?: string | null;
}

interface GoldenTemplateProps {
  member: Member;
  template?: any;
  className?: string;
}

// Current-address lines for the card (native address is intentionally never shown).
function getCurrentAddressLines(member: Member, names: Record<LocationLevel, string>): string[] {
  const isIndia = (member.country || '').toLowerCase() === 'india';
  if (isIndia) {
    const line1 = member.village ? names.village : '';
    const line2 = [member.taluk && names.taluk, member.district && names.district]
      .filter(Boolean).join(', ');
    const line3 = member.state ? names.state : '';
    return [line1, line2, line3].filter(Boolean);
  }
  return [member.country && names.country, member.state && names.state].filter(Boolean) as string[];
}

// Position of the photo frame's opening in new_ID_card_bg.jpg, in px on the
// 400×600 card. Re-measure these if the background artwork changes.
const PHOTO_FRAME = { centerX: 198, centerY: 120, diameter: 124 };

const GoldenTemplate: React.FC<GoldenTemplateProps> = ({ member, className = '' }) => {
  // Fallback values for demonstration if member data is not fully available
  const resolveProfilePic = (pic?: string) => {
    if (!pic) return 'https://i.ibb.co/6wmN2S1/profile-pic.jpg';
    if (pic.startsWith('http')) return pic;
    return `${API_URL}/${pic}`;
  };

  const { language } = useLanguage();
  const locationNames = useLocationNames(member);
  const locationLines = getCurrentAddressLines(member, locationNames);
  // Fallback to raw address if no structured location available
  const fallbackAddress = locationLines.length === 0 ? (member.address || '') : null;

  const memberData = {
    id: member.id,
    profilePicture: resolveProfilePic(member.profilePicture),
    fullName: member.fullName,
    jobDescription: member.jobDescription,
    mobile: member.mobile,
    bloodGroup: member.bloodGroup,
    locationLines,
    fallbackAddress,
  };
  return (
    <div 
      className={`w-[400px] h-[600px] rounded-lg shadow-lg overflow-hidden relative bg-cover bg-center ${className}`}
      style={{ backgroundImage: "url('/new_ID_card_bg.jpg')" }}
    >
        {/* <div className="absolute -top-16 -left-20 w-80 h-80 bg-white/30 rounded-full"></div> */}
        {/* Background image instead of <img object-cover>: html2canvas ignores object-fit and would stretch the photo in downloads. */}
        <div
            role="img"
            aria-label="Profile Picture"
            className="absolute z-10 rounded-full bg-cover bg-center bg-no-repeat"
            style={{
                left: PHOTO_FRAME.centerX,
                top: PHOTO_FRAME.centerY,
                width: PHOTO_FRAME.diameter,
                height: PHOTO_FRAME.diameter,
                transform: 'translate(-50%, -50%)',
                backgroundImage: `url("${memberData.profilePicture}")`,
            }}
        />

        <div className="relative p-12 flex flex-col h-full right-6">
            {/* <h1 className="text-red-600 text-4xl font-bold text-center mb-4">MUTHARAIYAR</h1> */}

         
            <div
              lang={language === 'tamil' ? 'ta' : 'en'}
              className="mt-44 text-black text-lg font-sans space-y-1 left-5 text-align-left"
            >
                <p className="font-bold text-left">
                  {memberData.fullName}
                  {memberData.bloodGroup && (
                    <span className="font-normal text-base ml-2">({memberData.bloodGroup})</span>
                  )}
                </p>
                <p className="text-left">{memberData.jobDescription}</p>
                <p className="text-left">{memberData.mobile}</p>
                {/* Address lines */}
                {memberData.locationLines.length > 0 ? (
                  memberData.locationLines.map((line, i) => (
                    <p key={i} className="text-left">{line}</p>
                  ))
                ) : (
                  memberData.fallbackAddress && (
                    <p className="text-left">{memberData.fallbackAddress}</p>
                  )
                )}
            </div>
            
            <div className="flex items-end justify-between mt-auto mb-8">
                <ContactQRCode contact={member} />

                {/* <div className="w-48">
                    <img 
                        src="/mutharaiyar-logo.png" 
                        alt="Mutharaiyar Organization Logo" 
                        className="w-full h-auto" 
                        onError={(e) => {
                            // Fallback to the original statue image if logo is not available
                            (e.target as HTMLImageElement).src = "https://i.ibb.co/3Y7j1b9/statue.png";
                        }}
                    />
                </div> */}
            </div>
        </div>
    </div>
  );
};

export default GoldenTemplate;