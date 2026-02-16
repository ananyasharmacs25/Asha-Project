import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  en: {
    translation: {
      "title": "ASHA Companion",
      "name_placeholder": "Mother/Child Name",
      "dob_label": "Date of Birth",
      "btn_check": "Check & Save",
      "result_title": "Vaccines Due:",
      "save_msg": "Data Saved Successfully!"
    }
  },
  hi: {
    translation: {
      "title": "आशा साथी",
      "name_placeholder": "माता/बच्चे का नाम",
      "dob_label": "जन्म तिथि",
      "btn_check": "जाँचें और सेव करें",
      "result_title": "टीके की सूची:",
      "save_msg": "डेटा सफलतापूर्वक सेव हो गया!"
    }
  }
};

i18n.use(initReactI18next).init({
  resources,
  lng: "hi", 
  interpolation: { escapeValue: false }
});

export default i18n;