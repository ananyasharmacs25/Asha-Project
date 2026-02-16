import React, { useState, useEffect } from 'react';
import { auth, db } from './firebase'; // Ensure firebase.js exports 'auth'
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "firebase/auth";
import { collection, addDoc, query, onSnapshot, orderBy, where } from "firebase/firestore";
import { useTranslation } from 'react-i18next';
import './i18n';
import { getVaccineSchedule, checkAdvancedRisk } from './vaccineLogic';

// --- MAIN APP COMPONENT (With Login Logic) ---
function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('home');

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
  }, []);

  if (loading) return <div style={centerStyle}>Loading Secure Health Gateway...</div>;

  // 1. If no user, show Login Page
  if (!user) return <LoginPage />;

  // 2. Extract Area Code from Email (e.g., ward5@asha.com -> ward5)
  const areaCode = user.email.split('@')[0].toUpperCase();

  return (
    <div style={{ fontFamily: 'Segoe UI, Tahoma, Verdana', paddingBottom: '70px', backgroundColor: '#f4f7f6', minHeight: '100vh' }}>
      {/* App Header with Logout */}
      <div style={{ background: '#1a73e8', color: 'white', padding: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
        <div style={{ textAlign: 'left' }}>
          <h2 style={{ margin: 0 }}>ASHA Pro | {areaCode}</h2>
          <span style={{ fontSize: '10px' }}>Worker: {user.email}</span>
        </div>
        <button onClick={() => signOut(auth)} style={logoutBtn}>Logout</button>
      </div>

      <div style={{ padding: '20px', maxWidth: '600px', margin: 'auto' }}>
        {activeTab === 'home' && <HomeForm area={areaCode} />}
        {activeTab === 'records' && <RecordsList area={areaCode} />}
        {activeTab === 'alerts' && <HighRiskAlerts area={areaCode} />}
      </div>

      <div style={bottomNav}>
        <button onClick={() => setActiveTab('home')} style={{...tabStyle, color: activeTab === 'home' ? '#1a73e8' : '#555'}}>🏠 Home</button>
        <button onClick={() => setActiveTab('records')} style={{...tabStyle, color: activeTab === 'records' ? '#1a73e8' : '#555'}}>📋 Records</button>
        <button onClick={() => setActiveTab('alerts')} style={{...tabStyle, color: activeTab === 'alerts' ? '#1a73e8' : '#555'}}>🚨 Alerts</button>
      </div>
    </div>
  );
}

// --- LOGIN COMPONENT ---
function LoginPage() {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');

  const handleLogin = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (e) { alert("Invalid ASHA ID or Password"); }
  };

  return (
    <div style={centerStyle}>
      <div style={{ background: 'white', padding: '40px', borderRadius: '20px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', textAlign: 'center' }}>
        <h2 style={{ color: '#1a73e8' }}>ASHA Companion Login</h2>
        <p style={{ color: '#666' }}>Enter your area-authorized credentials</p>
        <input placeholder="ASHA ID (Email)" onChange={e => setEmail(e.target.value)} style={inputStyle} />
        <input type="password" placeholder="Password" onChange={e => setPass(e.target.value)} style={inputStyle} />
        <button onClick={handleLogin} style={btnStyle}>Access Area Portal</button>
      </div>
    </div>
  );
}

// --- UPDATED HOME FORM (With SMS & Hospital Logic) ---
function HomeForm({ area }) {
  const { i18n } = useTranslation();
  const [type, setType] = useState('Mother');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [fPhone, setFPhone] = useState('');
  const [dob, setDob] = useState('');
  const [age, setAge] = useState('');
  const [bp, setBp] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [riskData, setRiskData] = useState(null);
  const [vaccines, setVaccines] = useState([]);

  const handleSave = async () => {
    if (!name || !dob || !phone || !fPhone) return alert("Bhai, Phone numbers are required for SMS alerts!");

    const risk = checkAdvancedRisk({ type, age: Number(age), bp: Number(bp), weight: Number(weight), height: Number(height) });
    const vaccineList = getVaccineSchedule(dob, type);
    
    setRiskData(risk);
    setVaccines(vaccineList);

    try {
      await addDoc(collection(db, "health_records"), {
        area, type, name, phone, familyPhone: fPhone, dob, age, bp, weight, height,
        vaccines: vaccineList,
        riskLevel: risk.level,
        riskStatus: risk.status,
        riskMessage: risk.message,
        diet: risk.diet,
        routine: risk.routine,
        prescription: risk.prescription,
        timestamp: new Date()
      });

      // Simulation of Messaging Innovation
      console.log(`[SMS SENT] To Patient ${phone}: Your health status is ${risk.status}.`);
      if (risk.level === 'High') {
        console.log(`[EMERGENCY SMS] To Family ${fPhone}: Critical Alert for ${name}. Refer to Hospital.`);
        console.log(`[HOSPITAL LINK] Area Doctor notified for ${area} region.`);
      }

      alert(`Success! Area ${area} record saved. SMS notifications triggered.`);
    } catch (e) { console.error(e); }
  };

  return (
    <div style={cardStyle}>
      <div style={{ textAlign: 'right', marginBottom: '15px' }}>
        <button style={langBtn} onClick={() => i18n.changeLanguage('en')}>EN</button>
        <button style={langBtn} onClick={() => i18n.changeLanguage('hi')}>हिंदी</button>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <button onClick={() => setType('Mother')} style={{...toggleBtn, background: type === 'Mother' ? '#1a73e8' : '#eee', color: type === 'Mother' ? 'white' : '#333'}}>Pregnant Mother</button>
        <button onClick={() => setType('Child')} style={{...toggleBtn, background: type === 'Child' ? '#1a73e8' : '#eee', color: type === 'Child' ? 'white' : '#333'}}>Newborn Child</button>
      </div>

      <input placeholder="Enter Full Name" onChange={(e) => setName(e.target.value)} style={inputStyle} />
      
      <div style={{ display: 'flex', gap: '10px' }}>
        <input placeholder="Patient Phone" onChange={(e) => setPhone(e.target.value)} style={inputStyle} />
        <input placeholder="Family Emergency No." onChange={(e) => setFPhone(e.target.value)} style={inputStyle} />
      </div>

      <label style={labelStyle}>{type === 'Mother' ? 'LMP / Last Period Date' : 'Child Date of Birth'}</label>
      <input type="date" onChange={(e) => setDob(e.target.value)} style={inputStyle} />
      
      <div style={{ display: 'flex', gap: '10px' }}>
        <input type="number" placeholder="Weight (kg)" onChange={(e) => setWeight(e.target.value)} style={inputStyle} />
        <input type="number" placeholder="Height (cm)" onChange={(e) => setHeight(e.target.value)} style={inputStyle} />
      </div>

      {type === 'Mother' && (
        <div style={{ display: 'flex', gap: '10px' }}>
          <input type="number" placeholder="Age" onChange={(e) => setAge(e.target.value)} style={inputStyle} />
          <input type="number" placeholder="BP (Systolic)" onChange={(e) => setBp(e.target.value)} style={inputStyle} />
        </div>
      )}

      <button onClick={handleSave} style={btnStyle}>Run AI Check & Notify PHC/Family</button>

      {riskData && (
        <div style={{ marginTop: '20px', padding: '15px', borderRadius: '12px', background: riskData.level === 'High' ? '#fff5f5' : '#f0fff4', border: `1px solid ${riskData.level === 'High' ? '#feb2b2' : '#9ae6b4'}` }}>
          <h3 style={{ color: riskData.level === 'High' ? '#c53030' : '#2f855a', marginTop: 0 }}>AI Summary: {riskData.status}</h3>
          <div style={infoBox}><strong>🥗 Diet:</strong> {riskData.diet}</div>
          <div style={infoBox}><strong>🚶 Routine:</strong> {riskData.routine}</div>
          <div style={infoBox}><strong>💊 Prescription:</strong> {riskData.prescription}</div>
        </div>
      )}
    </div>
  );
}

// --- UPDATED RECORDS LIST (Filtered by Area) ---
function RecordsList({ area }) {
  const [records, setRecords] = useState([]);
  useEffect(() => {
    // INNOVATION: Query only records belonging to the logged-in ASHA's area
    const q = query(collection(db, "health_records"), where("area", "==", area));
    return onSnapshot(q, (snapshot) => {
      setRecords(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
  }, [area]);

  return (
    <div>
      <h3>📊 {area} Health Heatmap</h3>
      {records.map((r) => (
        <div key={r.id} style={{ ...cardStyle, borderLeft: `8px solid ${r.riskLevel === 'High' ? '#ef5350' : '#66bb6a'}`, marginBottom: '15px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <strong>{r.name} ({r.type})</strong>
            <span style={{ fontSize: '10px', background: r.riskLevel === 'High' ? '#ef5350' : '#66bb6a', color: 'white', padding: '3px 8px', borderRadius: '5px' }}>{r.riskLevel}</span>
          </div>
          <p style={{ fontSize: '12px' }}>Phone: {r.phone} | Status: {r.riskStatus}</p>
        </div>
      ))}
    </div>
  );
}

// --- UPDATED ALERTS (Critical Referrals) ---
function HighRiskAlerts({ area }) {
  const [critical, setCritical] = useState([]);
  useEffect(() => {
    const q = query(collection(db, "health_records"), where("area", "==", area), where("riskLevel", "==", "High"));
    return onSnapshot(q, (snapshot) => {
      setCritical(snapshot.docs.map(doc => doc.data()));
    });
  }, [area]);

  return (
    <div>
      <h3 style={{ color: '#d32f2f' }}>🚨 {area} Emergency Referrals</h3>
      {critical.map((c, i) => (
        <div key={i} style={{ background: '#fff5f5', border: '1px solid #feb2b2', padding: '15px', borderRadius: '12px', marginBottom: '10px' }}>
          <strong style={{ color: '#c53030' }}>URGENT: {c.name}</strong>
          <p style={{ fontSize: '13px' }}>Notify Family: {c.familyPhone} | PHC Referral Triggered</p>
        </div>
      ))}
    </div>
  );
}

// --- STYLE OBJECTS ---
const centerStyle = { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f4f7f6' };
const cardStyle = { background: 'white', padding: '20px', borderRadius: '15px', boxShadow: '0 4px 15px rgba(0,0,0,0.08)' };
const infoBox = { padding: '10px', marginBottom: '8px', borderRadius: '8px', background: 'white', fontSize: '14px', border: '1px solid #edf2f7' };
const bottomNav = { position: 'fixed', bottom: 0, width: '100%', display: 'flex', background: '#fff', borderTop: '1px solid #ddd', height: '65px' };
const tabStyle = { flex: 1, border: 'none', background: 'none', cursor: 'pointer', fontSize: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' };
const inputStyle = { width: '100%', padding: '12px', marginBottom: '12px', borderRadius: '8px', border: '1px solid #ddd', boxSizing: 'border-box' };
const btnStyle = { width: '100%', padding: '14px', backgroundColor: '#1a73e8', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' };
const labelStyle = { fontSize: '12px', color: '#666', fontWeight: 'bold', display: 'block' };
const toggleBtn = { flex: 1, padding: '10px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' };
const langBtn = { background: '#f0f0f0', border: '1px solid #ccc', padding: '5px 10px', borderRadius: '5px', marginLeft: '5px', cursor: 'pointer' };
const logoutBtn = { background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer', fontSize: '12px' };

export default App;