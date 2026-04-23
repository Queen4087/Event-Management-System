import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      "nav": {
        "home": "Home",
        "dashboard": "Dashboard",
        "signin": "Sign In",
        "admin": "Admin"
      },
      "home": {
        "hero_title": "Discover Unforgettable",
        "hero_accent": "Events",
        "hero_sub": "The ultimate destination for premium ticketing and event management in Ethiopia.",
        "search_placeholder": "Search events by name or category...",
        "featured": "Featured Events",
        "details": "View Details"
      },
      "admin": {
        "panel": "Admin Control Panel",
        "users": "User Management",
        "users_desc": "Manage all users and view roles.",
        "events": "Event Approvals",
        "events_desc": "Review and manage all events.",
        "view": "View Data"
      }
    }
  },
  am: {
    translation: {
      "nav": {
        "home": "መነሻ",
        "dashboard": "ዳሽቦርድ",
        "signin": "ግባ",
        "admin": "አስተዳዳሪ"
      },
      "home": {
        "hero_title": "የማይረሱ ",
        "hero_accent": "ክስተቶችን ይፈልጉ",
        "hero_sub": "በኢትዮጵያ ውስጥ ለላቀ የትኬት ሽያጭ እና ለክስተቶች አስተዳደር የመጨረሻው መድረሻ።",
        "search_placeholder": "ክስተቶችን በስም ወይም በምድብ ይፈልጉ...",
        "featured": "ተለይተው የቀረቡ ክስተቶች",
        "details": "ዝርዝሩን ይመልከቱ"
      },
      "admin": {
        "panel": "የአስተዳዳሪ ቁጥጥር ፓነል",
        "users": "የተጠቃሚ አስተዳደር",
        "users_desc": "ሁሉንም ተጠቃሚዎች ያስተዳድሩ እና ሚናዎችን ይመልከቱ።",
        "events": "የክስተት ማጽደቆች",
        "events_desc": "ሁሉንም ክስተቶች ይገምግሙ እና ያስተዳድሩ።",
        "view": "መረጃውን ይመልከቱ"
      }
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
