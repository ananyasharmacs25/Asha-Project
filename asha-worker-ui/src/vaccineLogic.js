/**
 * Vaccination Roadmap Generator
 * Calculates specific dates and doses based on LMP (for Mothers) or DOB (for Children).
 */
export const getVaccineSchedule = (date, type, status = "pending") => {
  const baseDate = new Date(date);
  const today = new Date();
  const diffWeeks = Math.floor((today - baseDate) / (1000 * 60 * 60 * 24 * 7));
  let schedule = [];

  if (type === "Mother") {
    // Maternal Health Timeline
    const tt1Date = new Date(baseDate.getTime() + (14 * 7 * 24 * 60 * 60 * 1000));
    const tt2Date = new Date(baseDate.getTime() + (20 * 7 * 24 * 60 * 60 * 1000));
    
    schedule.push({ 
      time: "Early Registration", 
      dose: "ANC Visit 1 & Blood Test", 
      date: baseDate.toLocaleDateString() 
    });

    schedule.push({ 
      time: "14-16 Weeks", 
      dose: "TT-1 (Tetanus) & IFA Tablets", 
      date: tt1Date.toLocaleDateString(),
      status: tt1Date < today ? "Missed/Action Needed" : "Upcoming"
    });

    schedule.push({ 
      time: "20-24 Weeks", 
      dose: "TT-2 & Calcium Support", 
      date: tt2Date.toLocaleDateString() 
    });

    schedule.push({ 
      time: "28-32 Weeks", 
      dose: "ANC Visit 3 & HB Monitoring", 
      date: new Date(baseDate.getTime() + (28 * 7 * 24 * 60 * 60 * 1000)).toLocaleDateString()
    });

    schedule.push({ 
      time: "Delivery Planning", 
      dose: "Institutional Delivery (PHC)", 
      date: "At Term" 
    });

  } else {
    // Child Immunization Timeline (WHO Standards)
    schedule.push({ 
      time: "At Birth", 
      dose: "BCG, Hep B-0, OPV-0", 
      date: baseDate.toLocaleDateString() 
    });
    
    const week6Date = new Date(baseDate.getTime() + (6 * 7 * 24 * 60 * 60 * 1000));
    const week10Date = new Date(baseDate.getTime() + (10 * 7 * 24 * 60 * 60 * 1000));
    const week14Date = new Date(baseDate.getTime() + (14 * 7 * 24 * 60 * 60 * 1000));

    schedule.push({ 
      time: "6 Weeks", 
      dose: "OPV-1, Pentavalent-1, Rota-1", 
      date: week6Date.toLocaleDateString(),
      status: week6Date < today ? "URGENT - Missed" : "Upcoming"
    });

    schedule.push({ 
      time: "10 Weeks", 
      dose: "OPV-2, Pentavalent-2, Rota-2", 
      date: week10Date.toLocaleDateString() 
    });

    schedule.push({ 
      time: "14 Weeks", 
      dose: "OPV-3, Pentavalent-3, fIPV-2", 
      date: week14Date.toLocaleDateString() 
    });

    schedule.push({ 
      time: "9 Months", 
      dose: "MR-1 (Measles/Rubella), Vit-A", 
      date: new Date(baseDate.getTime() + (39 * 7 * 24 * 60 * 60 * 1000)).toLocaleDateString() 
    });
  }
  return schedule;
};

/**
 * Advanced AI Risk Assessment Logic
 * Detects High Risk Pregnancy (HRP) and Severe Acute Malnutrition (SAM).
 */
export const checkAdvancedRisk = (data) => {
  const { type, age, bp, weight, height } = data;
  
  // Default: Stable Condition
  let result = { 
    level: "Low", 
    status: "Healthy Progress", 
    diet: "Standard Diet: Milk, Green Veggies, Fruits",
    routine: "Normal activity & 8 hours sleep",
    prescription: "Regular Supplements"
  };

  if (type === "Mother") {
    const isHRP = Number(age) > 35 || Number(bp) > 140 || Number(weight) < 45;
    if (isHRP) {
      result = {
        level: "High",
        status: "High Risk Pregnancy (HRP)",
        diet: "High Protein, Iron-rich foods, Low Salt",
        routine: "Strict Bed Rest & BP monitoring",
        prescription: "IFA Tablets + Meds (Refer to Civil Hospital)"
      };
    }
  } else {
    // SAM Detection using BMI and Weight thresholds
    const bmi = Number(weight) / ((Number(height) / 100) ** 2);
    
    if (bmi < 13.5 || Number(weight) < 2.5) { 
      result = {
        level: "High",
        status: "Severe Malnutrition (SAM)",
        diet: "F-75/F-100 Milk, Energy-dense paste (RUTF)",
        routine: "Frequent feeding (every 2 hours) & Warmth",
        prescription: "Vitamin A + Referral to NRC"
      };
    } else if (bmi > 25) { 
      result = {
        level: "High",
        status: "Childhood Obesity",
        diet: "Fiber rich (Dalia), strictly no sugar/snacks",
        routine: "60 mins active play, zero screen time",
        prescription: "Pediatric Consultation Required"
      };
    }
  }
  return result;
};
