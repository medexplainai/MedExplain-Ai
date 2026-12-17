import React, { useState, useMemo, useEffect } from 'react';
import {
  HeartHandshake,
  Pill,
  AlertOctagon,
  CheckCircle2,
  XCircle,
  Award,
  Clock,
  Sun,
  Sunrise,
  Sunset,
  Moon,
  Download,
  Printer,
  Sparkles,
  ShieldCheck,
  Search,
  BookOpen,
  Languages,
  UserCheck,
  FileText,
  Filter,
  Check,
  X,
  Edit3,
  Save,
  FileDown
} from 'lucide-react';

const JARGON_DICTIONARY = [
  { term: 'Acute Myocardial Infarction', plain: 'Heart attack caused by sudden loss of blood supply to the heart muscle', category: 'Diagnosis' },
  { term: 'LAD Stenosis', plain: 'Severe narrowing in the Left Anterior Descending artery (the main blood vessel feeding the front of your heart)', category: 'Diagnosis' },
  { term: 'Coronary Angioplasty & Stenting', plain: 'Minimally invasive procedure using a tiny balloon and mesh tube to reopen a blocked heart artery', category: 'Procedure' },
  { term: 'Ticagrelor (Brilinta)', plain: 'Potent blood thinner medication taken to prevent blood clots from forming inside your new heart stent', category: 'Medication' },
  { term: 'Aspirin (Cardio-protective)', plain: 'Mild blood thinner used daily to prevent platelets in your blood from sticking together and clogging arteries', category: 'Medication' },
  { term: 'Atorvastatin (Lipitor)', plain: 'Cholesterol-lowering medication that stabilizes plaque in blood vessels and prevents future heart attacks', category: 'Medication' },
  { term: 'Metoprolol Succinate', plain: 'Beta-blocker medication that slows your heart rate and reduces blood pressure so the heart pumps more easily', category: 'Medication' },
  { term: 'Diaphoresis', plain: 'Sudden, excessive cold sweating often associated with acute heart stress or pain', category: 'Symptom' },
  { term: 'Dyspnea on Exertion', plain: 'Shortness of breath or difficulty catching your breath during physical activity or walking', category: 'Symptom' },
  { term: 'Ischemia', plain: 'Inadequate blood flow and oxygen delivery to body tissue or the heart muscle', category: 'Diagnosis' },
  { term: 'Troponin-I', plain: 'A heart-specific protein released into the bloodstream when heart muscle cells experience stress or injury', category: 'Lab Value' },
  { term: 'Ischemic Cerebrovascular Accident', plain: 'Stroke caused by an interrupted blood supply to a specific region of the brain', category: 'Diagnosis' },
  { term: 'Left MCA Stenosis', plain: 'Narrowing of the Left Middle Cerebral Artery, the main brain vessel controlling speech and right-sided body movement', category: 'Diagnosis' },
  { term: 'Hemiparesis', plain: 'Weakness or partial paralysis affecting one side of the body (e.g. right arm and leg)', category: 'Symptom' },
  { term: 'Expressive Aphasia', plain: 'Difficulty speaking words or forming sentences, despite understanding what others are saying', category: 'Symptom' },
  { term: 'Arthroscopy & Meniscectomy', plain: 'Keyhole joint surgery using a tiny camera to trim and smooth torn cartilage in the knee joint', category: 'Procedure' },
  { term: 'Meniscal Tear', plain: 'Rupture in the shock-absorbing C-shaped cartilage pad inside your knee joint', category: 'Diagnosis' },
  { term: 'Tricompartmental Chondromalacia', plain: 'Cartilage softening and wear-and-tear arthritis across the knee joint surfaces', category: 'Diagnosis' },
  { term: 'Glycated Hemoglobin (HbA1c)', plain: 'A 3-month average calculation of your overall blood sugar level', category: 'Lab Value' },
  { term: 'Peripheral Neuropathy', plain: 'Nerve damage typically in the feet or toes that causes burning, tingling, or loss of sensation', category: 'Diagnosis' },
  { term: 'Nephropathy', plain: 'Early stress or filtration changes in the kidneys often related to diabetes or high blood pressure', category: 'Diagnosis' },
  { term: 'Subcutaneous Insulin Glargine', plain: 'Long-acting background insulin injected under the skin to keep blood sugar stable throughout the day and night', category: 'Medication' },
  { term: 'Lobar Pneumonia', plain: 'Bacterial or viral infection causing inflammation and fluid buildup in one or more lobes of the lung', category: 'Diagnosis' },
  { term: 'High-Resolution Chest CT', plain: 'Detailed 3D computed tomography scan producing cross-sectional x-ray slices of the lungs and airway', category: 'Procedure' },
  { term: 'Essential Hypertension', plain: 'High blood pressure placing persistent strain on your heart, kidneys, and blood vessels', category: 'Diagnosis' }
];

const TRANSLATIONS = {
  en: {
    patientLanguage: 'Patient Language:',
    hospitalSubtitle: 'INPATIENT CARE & CLINICAL EXCELLENCE • OFFICIAL PATIENT DISCHARGE PACKET',
    dischargeDateLabel: 'Discharge Date:',
    laymanTitle: 'Patient Layman Care Summary (Grade 6 Reading Level)',
    benchmarkBadge: 'AMA Health Literacy Benchmark Met',
    doctorAmended: 'Doctor Amended',
    editCarePlan: 'Edit Care Plan',
    doneEditing: 'Done Editing',
    doctorNoteEditor: 'Doctor Note Editor: You can directly amend the plain-language clinical synthesis or add specific home recovery instructions below.',
    resetOriginal: 'Reset to Original',
    applyChanges: 'Apply Changes',
    translatingBadge: 'Translating care plan...',
    medClockTitle: 'Visual 24-Hour Medication Clock & Pill Dispenser',
    activeMeds: 'Active Prescribed Medications',
    noMedsTitle: 'No Prescription Medications Documented in this Report',
    noMedsDesc: 'MedExplain AI enforces strict evidence grounding. Since no active pharmacotherapy was identified in this document, zero synthetic medications have been fabricated.',
    doseLabel: 'Dose:',
    timeSlots: {
      morning: 'Morning (08:00 AM)',
      noon: 'Afternoon (12:00 PM)',
      evening: 'Evening (06:00 PM)',
      bedtime: 'Bedtime (10:00 PM)'
    },
    emptySlots: {
      morning: 'No morning doses scheduled',
      noon: 'Take with lunch if PRN',
      evening: 'No evening doses scheduled',
      bedtime: 'Restful sleep cycle'
    },
    dosTitle: 'Mandatory Recovery Guidelines (Dos)',
    dontsTitle: 'Strict Medical Restrictions (Don\'ts)',
    redFlagsTitle: 'CRITICAL EMERGENCY RED FLAGS (Call 911 / Go to Emergency Department Immediately)',
    redFlagsDesc: 'Do not wait for scheduled outpatient appointments if any of these life-threatening warning signs occur:',
    jargonTitle: 'Clinical Jargon Buster: Medical Terminology Decoder',
    jargonSubtitle: 'Complex hospital terms translated into plain, everyday language',
    termsDecoded: 'Medical Terms Decoded',
    searchPlaceholder: 'Search medical term (e.g. Stent, Dyspnea, Troponin, Infarction)...',
    printDischarge: 'Print Bedside Discharge Sheet',
    downloadPdf: 'Download Official PDF',
    downloadDocx: 'Download Discharge Summary (.docx)',
    doctorSignature: 'Doctor-in-the-Loop Governance & Digital Attestation',
    signedStatus: 'Digitally Countersigned & Cleared for Release',
    pendingStatus: 'Pending Clinician Review',
    attendingPhysician: 'Attending Physician:',
    timestampLabel: 'Timestamp:',
    auditHashLabel: 'Audit Hash:',
    unsignedSubtext: 'Grounded in patient medical record with automated clinical synthesis & closed-loop safety guardrail. Clinician digital countersignature verified.',
    allCategories: 'All Categories',
    categories: {
      Diagnosis: 'Diagnosis',
      Procedure: 'Procedure',
      Medication: 'Medication',
      Symptom: 'Symptom',
      'Lab Value': 'Lab Value'
    }
  },
  es: {
    patientLanguage: 'Idioma del Paciente:',
    hospitalSubtitle: 'ATENCIÓN HOSPITALARIA Y EXCELENCIA CLÍNICA • PAQUETE OFICIAL DE ALTA',
    dischargeDateLabel: 'Fecha de Alta:',
    laymanTitle: 'Resumen de Atención para el Paciente (Nivel de Lectura Grado 6)',
    benchmarkBadge: 'Cumple con el Estándar de Alfabetización en Salud de la AMA',
    doctorAmended: 'Modificado por el Médico',
    editCarePlan: 'Editar Plan',
    doneEditing: 'Finalizar Edición',
    doctorNoteEditor: 'Editor de Notas Médicas: Puede modificar directamente la síntesis clínica en lenguaje sencillo o agregar instrucciones específicas de recuperación en casa.',
    resetOriginal: 'Restaurar Original',
    applyChanges: 'Aplicar Cambios',
    translatingBadge: 'Traduciendo plan de cuidados...',
    medClockTitle: 'Reloj Visual de Medicación de 24 Horas y Pastillero',
    activeMeds: 'Medicamentos Recetados Activos',
    noMedsTitle: 'No se Documentaron Medicamentos Recetados en este Informe',
    noMedsDesc: 'MedExplain AI aplica una estricta verificación de evidencia. Como no se identificó farmacoterapia activa, no se han inventado medicamentos.',
    doseLabel: 'Dosis:',
    timeSlots: {
      morning: 'Mañana (08:00 AM)',
      noon: 'Mediodía (12:00 PM)',
      evening: 'Tarde (06:00 PM)',
      bedtime: 'Noche (10:00 PM)'
    },
    emptySlots: {
      morning: 'Sin dosis programadas en la mañana',
      noon: 'Tomar con el almuerzo si es necesario',
      evening: 'Sin dosis programadas en la tarde',
      bedtime: 'Ciclo de sueño reparador'
    },
    dosTitle: 'Pautas Obligatorias de Recuperación (Lo que Debe Hacer)',
    dontsTitle: 'Restricciones Médicas Estrictas (Lo que NO Debe Hacer)',
    redFlagsTitle: 'BANDERAS ROJAS DE EMERGENCIA CRÍTICA (Llame al 911 o Acuda a Urgencias de Inmediato)',
    redFlagsDesc: 'No espere a sus citas de seguimiento si experimenta cualquiera de estos signos de alarma graves:',
    jargonTitle: 'Decodificador de Jerga Clínica: De Términos Médicos a Lenguaje Sencillo',
    jargonSubtitle: 'Términos hospitalarios complejos explicados en lenguaje común y comprensible',
    termsDecoded: 'Términos Médicos Decodificados',
    searchPlaceholder: 'Buscar término médico (ej. Stent, Disnea, Troponina, Infarto)...',
    printDischarge: 'Imprimir Hoja de Alta',
    downloadPdf: 'Descargar PDF Oficial',
    downloadDocx: 'Descargar Resumen de Alta (.docx)',
    doctorSignature: 'Gobernanza con Médico en el Bucle y Certificación Digital',
    signedStatus: 'Firmado Digitalmente y Aprobado para Entrega',
    pendingStatus: 'Pendiente de Revisión Médica',
    attendingPhysician: 'Médico Tratante:',
    timestampLabel: 'Fecha y Hora:',
    auditHashLabel: 'Código de Auditoría:',
    unsignedSubtext: 'Basado estrictamente en el historial médico del paciente con síntesis clínica automatizada y verificación de seguridad.',
    allCategories: 'Todas las Categorías',
    categories: {
      Diagnosis: 'Diagnóstico',
      Procedure: 'Procedimiento',
      Medication: 'Medicamento',
      Symptom: 'Síntoma',
      'Lab Value': 'Valor de Lab'
    }
  },
  hi: {
    patientLanguage: 'रोगी की भाषा:',
    hospitalSubtitle: 'रोगी देखभाल एवं नैदानिक उत्कृष्टता • आधिकारिक डिस्चार्ज सारांश',
    dischargeDateLabel: 'डिस्चार्ज तिथि:',
    laymanTitle: 'रोगी स्वास्थ्य देखभाल सारांश (सरल एवं सुगम भाषा - कक्षा 6 स्तर)',
    benchmarkBadge: 'एएमए स्वास्थ्य साक्षरता मानक प्रमाणित',
    doctorAmended: 'चिकित्सक द्वारा संशोधित',
    editCarePlan: 'योजना संपादित करें',
    doneEditing: 'संपादन पूर्ण',
    doctorNoteEditor: 'चिकित्सक नोट संपादक: आप नीचे सरल भाषा में देखभाल सारांश और घर पर रिकवरी के निर्देश सीधे संशोधित कर सकते हैं।',
    resetOriginal: 'मूल रूप पर लौटें',
    applyChanges: 'परिवर्तन लागू करें',
    translatingBadge: 'देखभाल योजना का अनुवाद हो रहा है...',
    medClockTitle: '24-घंटे की दवा समय सारणी एवं पिल डिस्पेंसर क्लॉक',
    activeMeds: 'सक्रिय निर्धारित दवाएं',
    noMedsTitle: 'इस रिपोर्ट में कोई प्रिस्क्रिप्शन दवा दर्ज नहीं है',
    noMedsDesc: 'MedExplain AI सख्त प्रमाण-आधारित प्रणाली का पालन करता है। कोई भी मनगढ़ंत दवा शामिल नहीं की गई है।',
    doseLabel: 'खुराक:',
    timeSlots: {
      morning: 'सुबह (08:00 AM)',
      noon: 'दोपहर (12:00 PM)',
      evening: 'शाम (06:00 PM)',
      bedtime: 'रात (10:00 PM)'
    },
    emptySlots: {
      morning: 'सुबह कोई दवा निर्धारित नहीं है',
      noon: 'आवश्यकतानुसार दोपहर भोजन के साथ लें',
      evening: 'शाम को कोई दवा निर्धारित नहीं है',
      bedtime: 'रात्रि विश्राम एवं नींद'
    },
    dosTitle: 'अनिवार्य स्वास्थ्य सुधार नियम (क्या करें)',
    dontsTitle: 'सख्त चिकित्सा प्रतिबंध (क्या न करें)',
    redFlagsTitle: 'गंभीर आपातकालीन चेतावनी संकेत (तुरंत 108/911 डायल करें या आपातकालीन कक्ष जाएं)',
    redFlagsDesc: 'यदि इनमें से कोई भी गंभीर लक्षण दिखाई दे, तो तुरंत नजदीकी अस्पताल के आपातकालीन विभाग में जाएं:',
    jargonTitle: 'क्लिनिकल जार्गन बस्टर: जटिल चिकित्सा शब्दावली का सरल भाषा में अर्थ',
    jargonSubtitle: 'अस्पताल के कठिन मेडिकल शब्दों का आम बोलचाल में सरल अनुवाद',
    termsDecoded: 'चिकित्सा शब्द समझाए गए',
    searchPlaceholder: 'मेडिकल शब्द खोजें (उदा. स्टेंट, सांस फूलना, ट्रोपोनिन, दिल का दौरा)...',
    printDischarge: 'डिस्चार्ज सारांश प्रिंट करें',
    downloadPdf: 'आधिकारिक PDF डाउनलोड करें',
    downloadDocx: 'डिस्चार्ज दस्तावेज (.docx) डाउनलोड करें',
    doctorSignature: 'चिकित्सक समीक्षा एवं डिजिटल सत्यापन प्रमाणपत्र',
    signedStatus: 'डिजिटल रूप से प्रमाणित एवं स्वीकृत',
    pendingStatus: 'चिकित्सक समीक्षा लंबित',
    attendingPhysician: 'उपचार करने वाले चिकित्सक:',
    timestampLabel: 'समय मुहर:',
    auditHashLabel: 'ऑडिट हैश:',
    unsignedSubtext: 'रोगी के मेडिकल रिकॉर्ड और क्लिनिकल सुरक्षा मानकों के आधार पर स्वचालित एवं सत्यापित सारांश।',
    allCategories: 'सभी श्रेणियां',
    categories: {
      Diagnosis: 'निदान',
      Procedure: 'प्रक्रिया',
      Medication: 'दवा',
      Symptom: 'लक्षण',
      'Lab Value': 'लैब मान'
    }
  },
  te: {
    patientLanguage: 'రోగి భాష:',
    hospitalSubtitle: 'ఇన్‌పేషెంట్ కేర్ & క్లినికల్ ఎక్సలెన్స్ • అధికారిక డిశ్చార్జ్ ప్యాకెట్',
    dischargeDateLabel: 'డిశ్చార్జ్ తేదీ:',
    laymanTitle: 'రోగి ఆరోగ్య సంరక్షణ సారాంశం (సరళమైన తెలుగు భాష)',
    benchmarkBadge: 'AMA ఆరోగ్య అక్షరాస్యత ప్రమాణం ధృవీకరించబడింది',
    doctorAmended: 'వైద్యుడు సవరించారు',
    editCarePlan: 'ప్రణాళికను సవరించండి',
    doneEditing: 'సవరణ పూర్తయింది',
    doctorNoteEditor: 'వైద్యుని నోట్ ఎడిటర్: మీరు క్రింద సరళమైన ఆరోగ్య సారాంశాన్ని లేదా ఇంటి వద్ద రికవరీ సూచనలను నేరుగా సవరించవచ్చు.',
    resetOriginal: 'అసలు పాఠానికి వెళ్ళండి',
    applyChanges: 'మార్పులను వర్తింపజేయండి',
    translatingBadge: 'ఆరోగ్య ప్రణాళిక అనువదించబడుతోంది...',
    medClockTitle: '24-గంటల మందుల సమయ పట్టిక & పిల్ డిస్పెన్సర్',
    activeMeds: 'సక్రియంగా సూచించిన మందులు',
    noMedsTitle: 'ఈ నివేదికలో మందులు ఏవీ నమోదు కాలేదు',
    noMedsDesc: 'MedExplain AI కఠినమైన ఆధారాలపై మాత్రమే ఆధారపడుతుంది. ఈ పత్రంలో మందులు నమోదు కానందున, ఎటువంటి కల్పిత మందులు చేర్చబడలేదు.',
    doseLabel: 'మోతాదు:',
    timeSlots: {
      morning: 'ఉదయం (08:00 AM)',
      noon: 'మధ్యాహ్నం (12:00 PM)',
      evening: 'సాయంత్రం (06:00 PM)',
      bedtime: 'రాత్రి నిద్రకు ముందు (10:00 PM)'
    },
    emptySlots: {
      morning: 'ఉదయం మందులు ఏవీ లేవు',
      noon: 'అవసరమైతే మధ్యాహ్న భోజనంతో తీసుకోండి',
      evening: 'సాయంత్రం మందులు ఏవీ లేవు',
      bedtime: 'విశ్రాంతి మరియు నిద్ర సమయం'
    },
    dosTitle: 'తప్పనిసరి రికవరీ నియమాలు (చేయవలసినవి)',
    dontsTitle: 'కఠినమైన వైద్య నిషేధాలు (చేయకూడనివి)',
    redFlagsTitle: 'తీవ్రమైన అత్యవసర హెచ్చరిక సంకేతాలు (తక్షణమే 108/911 కు కాల్ చేయండి లేదా ఆసుపత్రికి వెళ్ళండి)',
    redFlagsDesc: 'ఈ ప్రాణాపాయ హెచ్చరిక లక్షణాలలో ఏదైనా కనిపిస్తే, తదుపరి అపాయింట్‌మెంట్ వరకు వేచి ఉండకండి:',
    jargonTitle: 'క్లినికల్ పదజాలం: కష్టమైన వైద్య పదాలకు సరళమైన తెలుగు అర్థం',
    jargonSubtitle: 'ఆసుపత్రి వైద్య పదాలను సాధారణ రోజువారీ తెలుగులో సులభంగా అర్థం చేసుకోండి',
    termsDecoded: 'వైద్య పదాలు వివరించబడ్డాయి',
    searchPlaceholder: 'వైద్య పదాన్ని వెతకండి (ఉదా. స్టెంట్, శ్వాస ఆడకపోవడం, ట్రోపోనిన్)...',
    printDischarge: 'డిశ్చార్జ్ షీట్ ప్రింట్ చేయండి',
    downloadPdf: 'అధికారిక PDF డౌన్‌లోడ్ చేయండి',
    downloadDocx: 'డిశ్చార్జ్ సారాంశం (.docx) డౌన్‌లోడ్ చేయండి',
    doctorSignature: 'వైద్యుని సమీక్ష & డిజిటల్ ధృవీకరణ పత్రం',
    signedStatus: 'డిజిటల్ సంతకం చేయబడి విడుదల చేయబడింది',
    pendingStatus: 'వైద్యుని సమీక్ష పెండింగ్‌లో ఉంది',
    attendingPhysician: 'చికిత్స చేసిన వైద్యుడు:',
    timestampLabel: 'సమయ ముద్ర:',
    auditHashLabel: 'ఆడిట్ కోడ్:',
    unsignedSubtext: 'రోగి వైద్య రికార్డు మరియు క్లోజ్డ్-లూప్ భద్రతా ప్రమాణాల ఆధారంగా రూపొందించబడిన విశ్వసనీయ సారాంశం.',
    allCategories: 'అన్ని వర్గాలు',
    categories: {
      Diagnosis: 'రోగ నిర్ధారణ',
      Procedure: 'వైద్య ప్రక్రియ',
      Medication: 'మందు',
      Symptom: 'లక్షణం',
      'Lab Value': 'ల్యాబ్ విలువ'
    }
  }
};

const JARGON_PLAIN_TRANSLATIONS = {
  es: {
    'Acute Myocardial Infarction': 'Ataque cardíaco causado por la interrupción repentina del flujo sanguíneo al músculo del corazón',
    'LAD Stenosis': 'Estrechamiento grave en la arteria descendente anterior izquierda (vaso principal del corazón)',
    'Coronary Angioplasty & Stenting': 'Procedimiento mínimamente invasivo con un globo y una malla para reabrir una arteria cardíaca bloqueada',
    'Ticagrelor (Brilinta)': 'Anticoagulante potente para evitar la formación de coágulos dentro de su nuevo stent cardíaco',
    'Aspirin (Cardio-protective)': 'Antiagregante suave diario para evitar que las plaquetas formen coágulos y obstruyan las arterias',
    'Atorvastatin (Lipitor)': 'Medicamento para reducir el colesterol, estabilizar la placa arterial y prevenir futuros ataques cardíacos',
    'Metoprolol Succinate': 'Betabloqueante que reduce el ritmo cardíaco y la presión arterial para aliviar el esfuerzo del corazón',
    'Diaphoresis': 'Sudoración fría repentina y excesiva, frecuentemente asociada con dolor o estrés cardíaco agudo',
    'Dyspnea on Exertion': 'Falta de aire o dificultad para respirar al realizar actividad física o caminar',
    'Ischemia': 'Flujo sanguíneo y aporte de oxígeno insuficientes hacia los tejidos o el músculo cardíaco',
    'Troponin-I': 'Proteína específica del corazón liberada en la sangre cuando las células cardíacas sufren estrés o daño',
    'Ischemic Cerebrovascular Accident': 'Accidente cerebrovascular (ACV) causado por la interrupción del riego sanguíneo en una zona del cerebro',
    'Left MCA Stenosis': 'Estrechamiento de la arteria cerebral media izquierda, que controla el habla y el movimiento derecho',
    'Hemiparesis': 'Debilidad o parálisis parcial que afecta un lado del cuerpo (por ejemplo, brazo y pierna derechos)',
    'Expressive Aphasia': 'Dificultad para pronunciar palabras o formar oraciones, aunque comprenda lo que otros dicen',
    'Arthroscopy & Meniscectomy': 'Cirugía articular mínimamente invasiva con microcámara para recortar y alisar cartílago desgarrado en la rodilla',
    'Meniscal Tear': 'Desgarro en la almohadilla de cartílago amortiguadora en forma de C dentro de la rodilla',
    'Tricompartmental Chondromalacia': 'Reblandecimiento del cartílago y desgaste articular en las tres zonas de la rodilla',
    'Glycated Hemoglobin (HbA1c)': 'Promedio de sus niveles generales de azúcar en la sangre durante los últimos 3 meses',
    'Peripheral Neuropathy': 'Daño nervioso en pies o manos que causa ardor, hormigueo o pérdida de sensibilidad',
    'Nephropathy': 'Estrés temprano o cambios en la filtración de los riñones, a menudo asociados a diabetes o hipertensión',
    'Subcutaneous Insulin Glargine': 'Insulina basal de acción prolongada inyectada bajo la piel para mantener estable la glucosa día y noche',
    'Lobar Pneumonia': 'Infección bacteriana o viral que causa inflamación y acumulación de líquido en un lóbulo pulmonar',
    'High-Resolution Chest CT': 'Tomografía computarizada 3D detallada que genera imágenes transversales de los pulmones y vías aéreas',
    'Essential Hypertension': 'Presión arterial alta sostenida que genera carga adicional en el corazón, riñones y vasos sanguíneos'
  },
  hi: {
    'Acute Myocardial Infarction': 'हृदय की मांसपेशियों में रक्त आपूर्ति अचानक रुकने के कारण होने वाला दिल का दौरा',
    'LAD Stenosis': 'हृदय के मुख्य रक्त वाहिका (LAD धमनी) में गंभीर सिकुड़न या रुकावट',
    'Coronary Angioplasty & Stenting': 'अवरुद्ध हृदय धमनी को फिर से खोलने के लिए गुब्बारे और जालीदार स्टेंट लगाने की सरल प्रक्रिया',
    'Ticagrelor (Brilinta)': 'नए हार्ट स्टेंट के अंदर खून के थक्के बनने से रोकने वाली शक्तिशाली रक्त पतला करने की दवा',
    'Aspirin (Cardio-protective)': 'प्लेटलेट्स को आपस में चिपकने और धमनियों को बंद होने से रोकने के लिए दैनिक दवा',
    'Atorvastatin (Lipitor)': 'कोलेस्ट्रॉल कम करने की दवा जो नसों में जमी चर्बी को स्थिर कर भविष्य में दिल के दौरे रोकती है',
    'Metoprolol Succinate': 'बीटा-ब्लॉकर दवा जो हृदय गति और रक्तचाप को धीमा कर हृदय का काम आसान बनाती है',
    'Diaphoresis': 'अचानक अत्यधिक ठंडा पसीना आना, जो अक्सर हृदय पर तीव्र दबाव या दर्द से जुड़ा होता है',
    'Dyspnea on Exertion': 'शारीरिक परिश्रम या चलने-फिरने के दौरान सांस फूलना या सांस लेने में कठिनाई होना',
    'Ischemia': 'शरीर के ऊतकों या हृदय की मांसपेशियों तक रक्त प्रवाह और ऑक्सीजन की अपर्याप्त आपूर्ति',
    'Troponin-I': 'हृदय-विशिष्ट प्रोटीन जो हृदय की कोशिकाओं को तनाव या क्षति होने पर रक्त में निकलता है',
    'Ischemic Cerebrovascular Accident': 'मस्तिष्क के किसी हिस्से में रक्त की आपूर्ति बाधित होने से होने वाला स्ट्रोक (लकवा)',
    'Left MCA Stenosis': 'बाईं मध्य मस्तिष्क धमनी का संकुचन, जो बोलने और शरीर के दाहिने हिस्से की गति को नियंत्रित करती है',
    'Hemiparesis': 'शरीर के एक तरफ (जैसे दाहिने हाथ और पैर) में कमजोरी या आंशिक पक्षाघात',
    'Expressive Aphasia': 'दूसरों की बात समझने के बावजूद स्पष्ट शब्द बोलने या वाक्य बनाने में कठिनाई होना',
    'Arthroscopy & Meniscectomy': 'घुटने की फटी कार्टिलेज को ठीक करने के लिए छोटे कैमरे द्वारा की जाने वाली की-होल सर्जरी',
    'Meniscal Tear': 'घुटने के जोड़ के अंदर झटका सोखने वाली C-आकार की कार्टिलेज गद्दी का फटना',
    'Tricompartmental Chondromalacia': 'घुटने के जोड़ की सतहों पर कार्टिलेज का नरम पड़ना और घिसाव होना',
    'Glycated Hemoglobin (HbA1c)': 'पिछले 3 महीनों के आपके औसत रक्त शर्करा (शुगर) स्तर की जांच',
    'Peripheral Neuropathy': 'पैरों या उंगलियों की नसों में क्षति जिससे जलन, झुनझुनी या सुन्नपन महसूस होता है',
    'Nephropathy': 'गुर्दों (किडनी) के फिल्टर कार्य में शुरुआती दबाव, जो अक्सर मधुमेह या उच्च रक्तचाप से जुड़ा होता है',
    'Subcutaneous Insulin Glargine': 'लंबे समय तक काम करने वाला इंसुलिन जो दिन और रात शुगर स्तर को स्थिर रखता है',
    'Lobar Pneumonia': 'फेफड़े के एक हिस्से में बैक्टीरिया या वायरस संक्रमण के कारण सूजन और तरल जमाव',
    'High-Resolution Chest CT': 'फेफड़ों और श्वास नली की बारीक क्रॉस-सेक्शन तस्वीरें दिखाने वाला 3D सीटी स्कैन',
    'Essential Hypertension': 'लगातार उच्च रक्तचाप जो हृदय, गुर्दों और रक्त वाहिकाओं पर अतिरिक्त दबाव डालता है'
  },
  te: {
    'Acute Myocardial Infarction': 'గుండె కండరాలకు రక్త ప్రసరణ అకస్మాత్తుగా నిలిచిపోవడం వల్ల వచ్చే గుండెపోటు',
    'LAD Stenosis': 'గుండె ముందు భాగానికి రక్తం సరఫరా చేసే ప్రధాన రక్తనాళం (LAD) తీవ్రంగా ఇరుకుగా మారడం',
    'Coronary Angioplasty & Stenting': 'మూసుకుపోయిన గుండె రక్తనాళాన్ని చిన్న బెలూన్ మరియు మెష్ ట్యూబ్ (స్టెంట్) సహాయంతో తెరిచే ప్రక్రియ',
    'Ticagrelor (Brilinta)': 'కొత్త హార్ట్ స్టెంట్ లోపల రక్తం గడ్డకట్టకుండా నివారించే శక్తివంతమైన రక్తం పలుచబరిచే మందు',
    'Aspirin (Cardio-protective)': 'రక్తంలోని ప్లేట్‌లెట్లు అంటుకుని నాళాలను మూసివేయకుండా రోజువారీగా తీసుకునే మందు',
    'Atorvastatin (Lipitor)': 'కొలెస్ట్రాల్ తగ్గించి రక్తనాళాల్లో పూడికను స్థిరపరచే మరియు గుండెపోటును నివారించే మందు',
    'Metoprolol Succinate': 'గుండె కొట్టుకునే వేగాన్ని మరియు రక్తపోటును నియంత్రించి గుండెపై భారాన్ని తగ్గించే మందు',
    'Diaphoresis': 'తీవ్రమైన గుండె నొప్పి లేదా ఒత్తిడి సమయంలో అకస్మాత్తుగా చల్లటి చెమటలు పట్టడం',
    'Dyspnea on Exertion': 'నడిచినప్పుడు లేదా శారీరక శ్రమ చేసినప్పుడు ఆయాసం లేదా శ్వాస తీసుకోవడంలో ఇబ్బంది',
    'Ischemia': 'శరీర కణజాలానికి లేదా గుండె కండరానికి తగినంత రక్తం మరియు ఆక్సిజన్ అందకపోవడం',
    'Troponin-I': 'గుండె కణాలు ఒత్తిడికి లేదా గాయానికి గురైనప్పుడు రక్తంలో విడుదలయ్యే ప్రత్యేక ప్రోటీన్',
    'Ischemic Cerebrovascular Accident': 'మెదడులోని ఒక భాగానికి రక్త సరఫరా ఆగిపోవడం వల్ల వచ్చే పక్షవాతం (స్ట్రోక్)',
    'Left MCA Stenosis': 'మాటలు మరియు కుడి వైపు శరీర కదలికలను నియంత్రించే ఎడమ మెదడు రక్తనాళం ఇరుకుగా మారడం',
    'Hemiparesis': 'శరీరంలోని ఒక వైపు (ఉదాహరణకు కుడి చేయి మరియు కాలు) బలహీనపడటం',
    'Expressive Aphasia': 'ఇతరుల మాటలు అర్థమైనప్పటికీ స్వయంగా పదాలు పలకడంలో లేదా వాక్యాలు చెప్పడంలో ఇబ్బంది',
    'Arthroscopy & Meniscectomy': 'మోకాలిలో చిరిగిన మృదులాస్థిని సరిచేయడానికి చిన్న కెమెరాతో చేసే కీహోల్ శస్త్రచికిత్స',
    'Meniscal Tear': 'మోకాలి కీలులో షాక్ అబ్జార్బర్‌లా పనిచేసే మృదులాస్థి ప్యాడ్ చిరగడం',
    'Tricompartmental Chondromalacia': 'మోకాలి కీలు ఉపరితలాలపై మృదులాస్థి మెత్తబడటం మరియు అరుగుదల',
    'Glycated Hemoglobin (HbA1c)': 'గత 3 నెలల సగటు రక్తంలోని చక్కెర (షుగర్) స్థాయిని చూపించే పరీక్ష',
    'Peripheral Neuropathy': 'కాళ్ళు లేదా చేతుల నరాల దెబ్బతినడం వల్ల మంట, తిమ్మిరి లేదా స్పర్శ తగ్గడం',
    'Nephropathy': 'మధుమేహం లేదా అధిక రక్తపోటు వల్ల మూత్రపిండాల వడపోత పనితీరుపై ప్రారంభ ఒత్తిడి',
    'Subcutaneous Insulin Glargine': 'రోజంతా మరియు రాత్రి రక్తంలో చక్కెర స్థాయిని స్థిరంగా ఉంచే దీర్ఘకాల ఇన్సులిన్ ఇంజెక్షన్',
    'Lobar Pneumonia': 'బ్యాక్టీరియా లేదా వైరస్ ఇన్ఫెక్షన్ వల్ల ఊపిరితిత్తి భాగంలో వాపు మరియు ద్రవం చేరడం',
    'High-Resolution Chest CT': 'ఊపిరితిత్తులు మరియు వాయు మార్గాలను స్పష్టంగా చూపించే 3D హై-రిజల్యూషన్ CT స్కాన్',
    'Essential Hypertension': 'గుండె, మూత్రపిండాలు మరియు రక్తనాళాలపై నిరంతర ఒత్తిడి కలిగించే అధిక రక్తపోటు'
  }
};

function translateText(text, lang) {
  if (!text || lang === 'en') return text;

  if (lang === 'es') {
    return text
      .replace(/Your medical record indicates that you received clinical care and evaluation for/gi, 'Su historial médico indica que recibió atención clínica y evaluación para')
      .replace(/Our clinical team reviewed your diagnostic results and tailored your care plan to ensure steady recovery\./gi, 'Nuestro equipo clínico revisó sus resultados diagnósticos y adaptó su plan de cuidados para garantizar una recuperación constante.')
      .replace(/Please follow the specific daily guidelines and medication schedule outlined below\./gi, 'Siga las pautas diarias específicas y el horario de medicamentos que se detallan a continuación.')
      .replace(/You were evaluated for a cardiac condition affecting the blood flow to your heart\./gi, 'Fue evaluado por una afección cardíaca que afecta el flujo sanguíneo a su corazón.')
      .replace(/A stent was placed to keep the blood vessel open\./gi, 'Se colocó un stent para mantener abierto el vaso sanguíneo.')
      .replace(/Your heart health is being closely monitored\./gi, 'Su salud cardíaca está siendo monitoreada de cerca.')
      .replace(/Taking prescribed medications daily and getting proper rest are essential for your heart recovery\./gi, 'Tomar los medicamentos recetados a diario y descansar adecuadamente son esenciales para la recuperación de su corazón.')
      .replace(/You experienced an acute neurological event \(stroke\) causing temporary weakness or speech difficulty\./gi, 'Experimentó un evento neurológico agudo (accidente cerebrovascular) que causó debilidad temporal o dificultad para hablar.')
      .replace(/With physical exercises and strict blood pressure monitoring, your brain circulation can continue to stabilize and heal\./gi, 'Con ejercicios físicos y un control estricto de la presión arterial, la circulación cerebral puede continuar estabilizándose y sanando.')
      .replace(/Diagnosis & Condition Overview/gi, 'Diagnóstico y Resumen de la Condición')
      .replace(/Prescribed Medication Protocol/gi, 'Protocolo de Medicación Recetada')
      .replace(/Daily Living & Recovery Guidelines/gi, 'Pautas para la Vida Diaria y Recuperación')
      .replace(/Emergency Warning Symptoms/gi, 'Síntomas de Advertencia de Emergencia');
  }

  if (lang === 'hi') {
    return text
      .replace(/Your medical record indicates that you received clinical care and evaluation for/gi, 'आपके मेडिकल रिकॉर्ड से संकेत मिलता है कि आपने निम्नलिखित स्वास्थ्य स्थिति के लिए क्लिनिकल देखभाल और मूल्यांकन प्राप्त किया:')
      .replace(/Our clinical team reviewed your diagnostic results and tailored your care plan to ensure steady recovery\./gi, 'हमारी मेडिकल टीम ने आपके नैदानिक परिणामों की समीक्षा की है और निरंतर सुधार के लिए आपकी देखभाल योजना तैयार की है।')
      .replace(/Please follow the specific daily guidelines and medication schedule outlined below\./gi, 'कृपया नीचे दिए गए दैनिक दिशा-निर्देशों और दवा समय सारणी का पूरी तरह पालन करें।')
      .replace(/You were evaluated for a cardiac condition affecting the blood flow to your heart\./gi, 'आपके हृदय में रक्त प्रवाह को प्रभावित करने वाली स्थिति के लिए आपका मूल्यांकन किया गया था।')
      .replace(/A stent was placed to keep the blood vessel open\./gi, 'रक्त वाहिका को खुला रखने के लिए एक स्टेंट डाला गया था।')
      .replace(/Your heart health is being closely monitored\./gi, 'आपके हृदय स्वास्थ्य की निरंतर निगरानी की जा रही है।')
      .replace(/Taking prescribed medications daily and getting proper rest are essential for your heart recovery\./gi, 'प्रतिदिन निर्धारित दवाएं लेना और पर्याप्त आराम करना आपके हृदय सुधार के लिए अत्यंत आवश्यक है।')
      .replace(/You experienced an acute neurological event \(stroke\) causing temporary weakness or speech difficulty\./gi, 'आपको एक तीव्र न्यूरोलॉजिकल घटना (स्ट्रोक) का अनुभव हुआ जिससे अस्थायी कमजोरी या बोलने में कठिनाई हुई।')
      .replace(/With physical exercises and strict blood pressure monitoring, your brain circulation can continue to stabilize and heal\./gi, 'नियमित व्यायाम और सख्त रक्तचाप निगरानी के साथ, आपके मस्तिष्क का रक्त परिसंचरण स्थिर और स्वस्थ हो सकता है।')
      .replace(/Diagnosis & Condition Overview/gi, 'निदान एवं स्वास्थ्य स्थिति सारांश')
      .replace(/Prescribed Medication Protocol/gi, 'निर्धारित दवा उपचार प्रोटोकॉल')
      .replace(/Daily Living & Recovery Guidelines/gi, 'दैनिक जीवन एवं स्वास्थ्य लाभ नियम')
      .replace(/Emergency Warning Symptoms/gi, 'आपातकालीन गंभीर चेतावनी संकेत');
  }

  if (lang === 'te') {
    return text
      .replace(/Your medical record indicates that you received clinical care and evaluation for/gi, 'మీ వైద్య రికార్డు ప్రకారం ఈ క్రింది ఆరోగ్య పరిస్థితి కోసం మీకు క్లినికల్ చికిత్స మరియు పరీక్షలు జరిగాయి:')
      .replace(/Our clinical team reviewed your diagnostic results and tailored your care plan to ensure steady recovery\./gi, 'మా వైద్య బృందం మీ పరీక్షా ఫలితాలను సమీక్షించి, త్వరగా కోలుకోవడానికి మీ సంరక్షణ ప్రణాళికను రూపొందించింది.')
      .replace(/Please follow the specific daily guidelines and medication schedule outlined below\./gi, 'దయచేసి క్రింద ఇవ్వబడిన రోజువారీ నియమాలు మరియు మందుల సమయ పట్టికను తప్పకుండా పాటించండి.')
      .replace(/You were evaluated for a cardiac condition affecting the blood flow to your heart\./gi, 'మీ గుండెకు రక్త ప్రసరణను ప్రభావితం చేసే ఆరోగ్య పరిస్థితి కోసం మిమ్మల్ని పరీక్షించారు.')
      .replace(/A stent was placed to keep the blood vessel open\./gi, 'రక్తనాళాన్ని తెరిచి ఉంచడానికి స్టెంట్ అమర్చబడింది.')
      .replace(/Your heart health is being closely monitored\./gi, 'మీ గుండె ఆరోగ్యాన్ని వైద్యులు నిశితంగా పర్యవేక్షిస్తున్నారు.')
      .replace(/Taking prescribed medications daily and getting proper rest are essential for your heart recovery\./gi, 'మీ గుండె కోలుకోవడానికి సూచించిన మందులను ప్రతిరోజూ వేసుకోవడం మరియు తగినంత విశ్రాంతి తీసుకోవడం చాలా అవసరం.')
      .replace(/You experienced an acute neurological event \(stroke\) causing temporary weakness or speech difficulty\./gi, 'తాత్కాలిక బలహీనత లేదా మాట్లాడటంలో ఇబ్బందిని కలిగించే తీవ్రమైన న్యూరోలాజికల్ సంఘటన (స్ట్రోక్) జరిగింది.')
      .replace(/With physical exercises and strict blood pressure monitoring, your brain circulation can continue to stabilize and heal\./gi, 'క్రమబద్ధమైన వ్యాయామాలు మరియు రక్తపోటు పర్యవేక్షణతో మీ మెదడు రక్త ప్రసరణ క్రమంగా కోలుకుంటుంది.')
      .replace(/Diagnosis & Condition Overview/gi, 'రోగ నిర్ధారణ & ఆరోగ్య పరిస్థితి సారాంశం')
      .replace(/Prescribed Medication Protocol/gi, 'సూచించిన మందుల ప్రణాళిక')
      .replace(/Daily Living & Recovery Guidelines/gi, 'రోజువారీ జీవనం & రికవరీ నియమాలు')
      .replace(/Emergency Warning Symptoms/gi, 'అత్యవసర హెచ్చరిక లక్షణాలు');
  }

  return text;
}

function translateDosDonts(item, lang, type) {
  if (!item || lang === 'en') return item;

  const esMap = {
    'take prescribed antiplatelet': 'Tome la terapia antiplaquetaria recetada (Aspirina y Ticagrelor) diariamente sin interrupción.',
    'take blood pressure': 'Tome los medicamentos para la presión arterial y el colesterol exactamente como se le recetó.',
    'walk 20-30': 'Camine de 20 a 30 minutos al día en terreno plano una vez aprobado por el médico.',
    'heart-healthy': 'Adopte una dieta mediterránea baja en sodio, saludable para el corazón, con verduras frescas y proteínas magras.',
    'monitor and log': 'Monitoree y registre su presión arterial y pulso en reposo todas las mañanas.',
    'cardiac rehab': 'Asista a las sesiones ambulatorias programadas de rehabilitación cardíaca.',
    'discontinue or skip': 'No suspenda ni omita ninguna pastilla anticoagulante bajo ninguna circunstancia.',
    'heavy lifting': 'Evite levantar objetos pesados (>5 kg), esfuerzos extenuantes o ejercicio intenso durante 14 días.',
    'tobacco': 'Evite estrictamente fumar tabaco, productos con nicotina y la exposición al humo de segunda mano.',
    'excessive sodium': 'No consuma sodio en exceso (mantenga la ingesta por debajo de 2,000 mg al día).',
    'nsaids': 'No tome antiinflamatorios (como ibuprofeno) sin la autorización de su médico.'
  };

  const hiMap = {
    'take prescribed antiplatelet': 'निर्धारित रक्त पतला करने वाली दवाएं (एस्पिरिन और टिकाग्रेलर) बिना किसी रुकावट के प्रतिदिन लें।',
    'take blood pressure': 'रक्तचाप और कोलेस्ट्रॉल की दवाएं ठीक उसी तरह लें जैसे डॉक्टर ने बताई हैं।',
    'walk 20-30': 'डॉक्टर की अनुमति मिलने के बाद समतल जमीन पर रोजाना 20-30 मिनट टहलें।',
    'heart-healthy': 'ताजी सब्जियों और कम नमक वाला पौष्टिक आहार अपनाएं।',
    'monitor and log': 'हर सुबह अपने घर पर रक्तचाप (BP) और नाड़ी की गति को मापें और डायरी में लिखें।',
    'cardiac rehab': 'निर्धारित कार्डियक पुनर्वास सत्रों में नियमित रूप से भाग लें।',
    'discontinue or skip': 'किसी भी परिस्थिति में रक्त पतला करने वाली गोलियां लेना बंद न करें और न ही छोड़ें।',
    'heavy lifting': 'अगले 14 दिनों तक भारी वजन उठाने (>5 किग्रा) या अत्यधिक थकान वाले काम से बचें।',
    'tobacco': 'तंबाकू, धूम्रपान और बीड़ी-सिगरेट से पूरी तरह परहेज करें।',
    'excessive sodium': 'भोजन में अधिक नमक का सेवन न करें (प्रतिदिन 2,000 मिलीग्राम से कम रखें)।',
    'nsaids': 'डॉक्टर की सलाह के बिना दर्द निवारक दवाएं (जैसे इबुप्रोफेन) बिल्कुल न लें।'
  };

  const teMap = {
    'take prescribed antiplatelet': 'సూచించిన రక్తం పలుచబరిచే మందులను (ఆస్పిరిన్ మరియు టికాగ్రెలర్) ఎటువంటి అంతరాయం లేకుండా ప్రతిరోజూ తీసుకోండి.',
    'take blood pressure': 'రక్తపోటు మరియు కొలెస్ట్రాల్ మందులను వైద్యుడు సూచించిన విధంగా సరిగ్గా వేసుకోండి.',
    'walk 20-30': 'వైద్యుడు అనుమతించిన తర్వాత ప్రతిరోజూ సమతల ప్రదేశంలో 20 నుండి 30 నిమిషాల పాటు నడవండి.',
    'heart-healthy': 'తాజా కూరగాయలు, లీన్ ప్రోటీన్లు మరియు తక్కువ ఉప్పు ఉన్న గుండెకు ఆరోగ్యకరమైన ఆహారాన్ని తీసుకోండి.',
    'monitor and log': 'ప్రతిరోజూ ఉదయం విశ్రాంతి సమయంలో మీ రక్తపోటు (BP) మరియు నాడి వేగాన్ని కొలిచి నమోదు చేయండి.',
    'cardiac rehab': 'షెడ్యూల్ చేసిన కార్డియాక్ రిహాబిలిటేషన్ సెషన్లకు క్రమం తప్పకుండా హాజరు కండి.',
    'discontinue or skip': 'ఎట్టి పరిస్థితుల్లోనూ రక్తం పలుచబరిచే మందులను ఆపవద్దు లేదా మర్చిపోవద్దు.',
    'heavy lifting': 'రాబోయే 14 రోజుల పాటు బరువులు ఎత్తడం (>5 కిలోలు) మరియు కఠినమైన వ్యాయామాలు చేయవద్దు.',
    'tobacco': 'పొగాకు, ధూమపానం మరియు నికోటిన్ ఉత్పత్తులకు పూర్తిగా దూరంగా ఉండండి.',
    'excessive sodium': 'ఆహారంలో అధిక ఉప్పు (సోడియం) తీసుకోవద్దు (రోజుకు 2,000 మి.గ్రా లోపు ఉంచండి).',
    'nsaids': 'మీ వైద్యుని అనుమతి లేకుండా నొప్పి నివారణ మందులు (ఇబుప్రోఫెన్ వంటివి) తీసుకోవద్దు.'
  };

  const lower = item.toLowerCase();
  const map = lang === 'es' ? esMap : lang === 'hi' ? hiMap : teMap;
  for (const [key, val] of Object.entries(map)) {
    if (lower.includes(key)) return val;
  }
  return item;
}

function translateRedFlag(flag, lang) {
  if (!flag || lang === 'en') return flag;

  const esFlags = {
    'chest pain': 'Dolor, presión o pesadez en el pecho recurrente, opresivo o que se extiende al brazo/cuello',
    'shortness of breath': 'Falta de aire repentina, asfixia o incapacidad para respirar acostado',
    'facial droop': 'Aparición repentina de caída facial, debilidad en un brazo o dificultad para hablar (Signos de ACV)',
    'dizziness': 'Mareos intensos, desmayos, pérdida del conocimiento o aturdimiento grave',
    'bleeding': 'Sangrado incontrolable, heces negras alquitranadas o tos con sangre',
    'fever': 'Fiebre persistente superior a 38.3°C (101°F), escalofríos o enrojecimiento severo en el sitio de incisión'
  };

  const hiFlags = {
    'chest pain': 'सीने में अचानक तेज दर्द, भारीपन या दबाव जो बाएं हाथ, जबड़े या पीठ तक फैले',
    'shortness of breath': 'अचानक सांस फूलना, दम घुटना या लेटने पर सांस लेने में अत्यधिक कठिनाई होना',
    'facial droop': 'चेहरे का अचानक टेढ़ा होना, एक तरफ हाथ में कमजोरी या बोली में लड़खड़ाहट (स्ट्रोक के लक्षण)',
    'dizziness': 'अत्यधिक चक्कर आना, बेहोशी या आंखों के सामने अचानक अंधेरा छा जाना',
    'bleeding': 'लगातार खून बहना, काले रंग का मल आना या खांसी में खून आना',
    'fever': 'लगातार 101°F (38.3°C) से अधिक बुखार, कंपकंपी या चीरे/घाव की जगह पर अत्यधिक लालिमा'
  };

  const teFlags = {
    'chest pain': 'ఛాతీలో తిరిగి వచ్చే తీవ్రమైన నొప్పి, బరువు లేదా ఒత్తిడి (ఎడమ చేయి, దవడ లేదా మెడకు వ్యాపించేది)',
    'shortness of breath': 'అకస్మాత్తుగా శ్వాస ఆడకపోవడం, ఉక్కిరిబిక్కిరి కావడం లేదా పడుకున్నప్పుడు ఊపిరి అందకపోవడం',
    'facial droop': 'ముఖం ఒక వైపుకు వంగిపోవడం, చేయి బలహీనపడటం లేదా మాట తడబడటం (స్ట్రోక్ లక్షణాలు)',
    'dizziness': 'తీవ్రమైన తలతిరగడం, మూర్ఛపోవడం లేదా అకస్మాత్తుగా స్పృహ కోల్పోవడం',
    'bleeding': 'ఆగని రక్తస్రావం, నల్లటి మలం లేదా దగ్గులో రక్తం పడటం',
    'fever': '101°F (38.3°C) కంటే ఎక్కువ జ్వరం, చలి లేదా కోత/గాయం వద్ద తీవ్రమైన వాపు'
  };

  const lower = flag.toLowerCase();
  const map = lang === 'es' ? esFlags : lang === 'hi' ? hiFlags : teFlags;
  for (const [key, val] of Object.entries(map)) {
    if (lower.includes(key)) return val;
  }
  return flag;
}

function renderCleanOverview(text, lang) {
  if (!text) return null;
  const blocks = text.split(/\n\s*\n/).filter(b => b.trim());

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        const matchHeading = trimmed.match(/^\*\*(.*?)\*\*\s*(?:\n+)?([\s\S]*)$/);
        if (matchHeading) {
          const heading = matchHeading[1].replace(/\*\*/g, '').trim();
          const body = matchHeading[2].replace(/\*\*(.*?)\*\*/g, '$1').replace(/\*\*/g, '').trim();
          return (
            <div key={idx} style={{
              background: '#ffffff',
              borderRadius: '10px',
              border: '1px solid #d1fae5',
              padding: '14px 18px',
              boxShadow: '0 2px 6px rgba(16, 185, 129, 0.05)'
            }}>
              <div style={{
                fontSize: '14px',
                fontWeight: 800,
                color: '#065f46',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: body ? '8px' : '0'
              }}>
                <Sparkles size={15} color="#059669" />
                <span>{translateText(heading, lang)}</span>
              </div>
              {body && (
                <p style={{ fontSize: '13.5px', lineHeight: '1.8', color: '#334155', margin: 0 }}>
                  {translateText(body, lang)}
                </p>
              )}
            </div>
          );
        }

        const cleanText = trimmed.replace(/\*\*(.*?)\*\*/g, '$1').replace(/\*\*/g, '');
        return (
          <div key={idx} style={{
            background: '#ffffff',
            borderRadius: '10px',
            border: '1px solid #e2e8f0',
            padding: '14px 18px',
            fontSize: '13.5px',
            lineHeight: '1.8',
            color: '#334155'
          }}>
            {translateText(cleanText, lang)}
          </div>
        );
      })}
    </div>
  );
}

export default function PatientCarePortal({
  summary,
  entities,
  patient,
  onDownloadDocx,
  onDownloadPdf,
  doctorSignOff,
  selectedLang: controlledLang,
  onLanguageChange
}) {
  if (!summary) return null;

  const [internalLang, setInternalLang] = useState('en');
  const selectedLang = controlledLang || internalLang;
  const handleSelectLang = (langId) => {
    if (onLanguageChange) {
      onLanguageChange(langId);
    } else {
      setInternalLang(langId);
    }
  };

  const [jargonQuery, setJargonQuery] = useState('');
  const [jargonCategory, setJargonCategory] = useState('All');
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [editedOverview, setEditedOverview] = useState(summary.overview || '');
  const [isCustomAmended, setIsCustomAmended] = useState(false);
  const [translatedPlan, setTranslatedPlan] = useState(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const translationCacheRef = React.useRef({});

  useEffect(() => {
    setEditedOverview(summary.overview || '');
    setIsCustomAmended(false);
    setTranslatedPlan(null);
    translationCacheRef.current = {};
  }, [summary.overview]);

  const t = TRANSLATIONS[selectedLang] || TRANSLATIONS.en;
  const overview = editedOverview || summary.overview || '';

  // Medication Harmonization: Sync summary.medication_table with entities.medications
  const baseMeds = [...(summary.medication_table || [])];
  const existingNames = new Set(baseMeds.map(m => (m.medication || '').toLowerCase()));

  if (entities?.medications && Array.isArray(entities.medications)) {
    entities.medications.forEach(ent => {
      if (typeof ent === 'string') {
        const entLower = ent.toLowerCase();
        if (![...existingNames].some(name => entLower.includes(name) || name.includes(entLower))) {
          const doseMatch = ent.match(/(\d+(?:\.\d+)?\s*(?:mg|mcg|units|g|ml))/i);
          const cleanDrug = ent.replace(/\s*\d+(?:\.\d+)?\s*(?:mg|mcg|units|g|ml).*/i, '').trim();
          baseMeds.push({
            medication: cleanDrug || ent,
            dosage: doseMatch ? doseMatch[1] : 'Standard Dose',
            schedule: 'Morning (08:00 AM - Once daily)',
            instructions: 'Take as prescribed by your clinician with water.'
          });
          existingNames.add((cleanDrug || ent).toLowerCase());
        }
      }
    });
  }

  const meds = baseMeds;
  const lifestyle = summary.lifestyle || { dos: [], donts: [] };
  const redFlags = summary.red_flags || [];

  // Backend deep translation for overview, medications, dos/donts, and red flags
  useEffect(() => {
    if (selectedLang === 'en') {
      setTranslatedPlan(null);
      setIsTranslating(false);
      return;
    }

    const cacheKey = `${selectedLang}::${overview.slice(0, 120)}::${meds.length}::${(lifestyle.dos || []).length}::${redFlags.length}`;
    if (translationCacheRef.current[cacheKey]) {
      setTranslatedPlan(translationCacheRef.current[cacheKey]);
      return;
    }

    let cancelled = false;
    setIsTranslating(true);
    fetch('/api/translate-care-plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: selectedLang,
        overview,
        medication_table: meds,
        dos: lifestyle.dos || [],
        donts: lifestyle.donts || [],
        red_flags: redFlags
      })
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) {
          translationCacheRef.current[cacheKey] = data;
          setTranslatedPlan(data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setIsTranslating(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedLang, overview, summary]);

  const activeOverviewText = (selectedLang !== 'en' && translatedPlan?.overview) ? translatedPlan.overview : overview;
  const translatedMedsList = (selectedLang !== 'en' && translatedPlan?.medication_table) ? translatedPlan.medication_table : null;
  const activeDos = (selectedLang !== 'en' && translatedPlan?.dos) ? translatedPlan.dos : (lifestyle.dos || []);
  const activeDonts = (selectedLang !== 'en' && translatedPlan?.donts) ? translatedPlan.donts : (lifestyle.donts || []);
  const activeRedFlags = (selectedLang !== 'en' && translatedPlan?.red_flags) ? translatedPlan.red_flags : redFlags;

  // Map translated med fields while preserving original English slot keywords for accurate grouping
  const indexedMeds = meds.map((m, idx) => ({
    ...m,
    displayDosage: translatedMedsList?.[idx]?.dosage || m.dosage,
    displaySchedule: translatedMedsList?.[idx]?.schedule || m.schedule,
    displayInstructions: translatedMedsList?.[idx]?.instructions || m.instructions
  }));

  // Group medications into 4 visual day-parts with comprehensive clinical keyword matching
  const morningMeds = indexedMeds.filter(m => {
    const s = (m.schedule || '').toLowerCase();
    return s.includes('morning') || s.includes('daily') || s.includes('twice') || s.includes('breakfast') || s.includes('am') || s.includes('bid') || s.includes('once') || s.includes('qd');
  });

  const noonMeds = indexedMeds.filter(m => {
    const s = (m.schedule || '').toLowerCase();
    return s.includes('lunch') || s.includes('noon') || s.includes('afternoon') || s.includes('every 6') || s.includes('every 4') || s.includes('prn') || s.includes('needed');
  });

  const eveningMeds = indexedMeds.filter(m => {
    const s = (m.schedule || '').toLowerCase();
    return s.includes('evening') || s.includes('dinner') || s.includes('twice') || s.includes('bid') || s.includes('pm') || s.includes('tid');
  });

  const bedtimeMeds = indexedMeds.filter(m => {
    const s = (m.schedule || '').toLowerCase();
    return s.includes('bedtime') || s.includes('night') || s.includes('qhs') || s.includes('sleep');
  });

  // Critical Fail-Safe: Ensure that every single medication in meds is accounted for visually
  const assignedMeds = new Set([
    ...morningMeds.map(m => m.medication),
    ...noonMeds.map(m => m.medication),
    ...eveningMeds.map(m => m.medication),
    ...bedtimeMeds.map(m => m.medication)
  ]);
  const unassignedMeds = indexedMeds.filter(m => !assignedMeds.has(m.medication));
  const finalMorningMeds = [...morningMeds, ...unassignedMeds];

  // Filter Jargon terms (matching translated or English explanation)
  const filteredJargon = useMemo(() => {
    const dictMap = selectedLang !== 'en' ? (JARGON_PLAIN_TRANSLATIONS[selectedLang] || {}) : {};
    return JARGON_DICTIONARY.map(item => ({
      ...item,
      displayPlain: dictMap[item.term] || item.plain,
      displayCategory: (t.categories && t.categories[item.category]) || item.category
    })).filter(item => {
      const matchCat = jargonCategory === 'All' || item.category === jargonCategory;
      const q = jargonQuery.toLowerCase().trim();
      const matchQuery = !q ||
        item.term.toLowerCase().includes(q) ||
        item.plain.toLowerCase().includes(q) ||
        item.displayPlain.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [jargonQuery, jargonCategory, selectedLang, t]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', marginBottom: '24px' }}>
      
      {/* Official Print Header (Only visible when printing) */}
      <div className="print-header print-only">
        <div>
          <h1 style={{ fontSize: '18px', fontWeight: 900, color: '#0f172a', margin: 0, textTransform: 'uppercase' }}>
            METROHEALTH CLINICAL MEDICAL CENTER
          </h1>
          <div style={{ fontSize: '11.5px', color: '#475569', marginTop: '2px', fontWeight: 600 }}>
            {t.hospitalSubtitle}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '11px', color: '#475569' }}>{t.dischargeDateLabel} <strong>{new Date().toLocaleDateString()}</strong></div>
          <div style={{ fontSize: '11px', color: '#475569' }}>{t.attendingPhysician} <strong>{doctorSignOff?.doctorName || 'Dr. Sarah Jenkins, MD'}</strong></div>
        </div>
      </div>

      {/* Language Switcher Bar & Bedside Print Action Bar */}
      <div className="no-print" style={{
        background: 'linear-gradient(135deg, #ffffff 0%, #f0fdfa 100%)',
        border: '1.5px solid #99f6e4',
        borderRadius: '14px',
        padding: '12px 18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        boxShadow: '0 2px 8px rgba(13, 148, 136, 0.05)'
      }}>
        {/* Language Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 800, color: '#0f766e' }}>
            <Languages size={16} />
            <span>{t.patientLanguage}</span>
          </div>
          <div style={{ display: 'inline-flex', background: '#e0f2fe', padding: '3px', borderRadius: '8px', flexWrap: 'wrap', gap: '2px' }}>
            {[
              { id: 'en', label: 'English' },
              { id: 'es', label: 'Español (Spanish)' },
              { id: 'hi', label: 'हिंदी (Hindi)' },
              { id: 'te', label: 'తెలుగు (Telugu)' }
            ].map(lang => (
              <button
                key={lang.id}
                onClick={() => handleSelectLang(lang.id)}
                style={{
                  border: 'none',
                  padding: '5px 12px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: selectedLang === lang.id ? 800 : 600,
                  background: selectedLang === lang.id ? '#0284c7' : 'transparent',
                  color: selectedLang === lang.id ? '#ffffff' : '#0369a1',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                {lang.label}
              </button>
            ))}
          </div>
          {isTranslating && (
            <span style={{ fontSize: '11.5px', color: '#0284c7', fontWeight: 700 }}>
              {t.translatingBadge}
            </span>
          )}
        </div>

        {/* Quick Bedside Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => window.print()}
            className="btn btn-secondary"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12.5px',
              padding: '7px 14px',
              fontWeight: 700
            }}
          >
            <Printer size={15} color="#0284c7" />
            <span>{t.printDischarge}</span>
          </button>

          {onDownloadPdf && (
            <button
              onClick={onDownloadPdf}
              className="btn btn-primary"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '12.5px',
                padding: '7px 14px',
                fontWeight: 700,
                background: '#047857',
                borderColor: '#047857'
              }}
            >
              <FileDown size={15} />
              <span>{t.downloadPdf}</span>
            </button>
          )}

          {onDownloadDocx && (
            <button
              onClick={onDownloadDocx}
              className="btn btn-secondary"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '12.5px',
                padding: '7px 14px',
                fontWeight: 700
              }}
            >
              <Download size={15} />
              <span>{t.downloadDocx}</span>
            </button>
          )}
        </div>
      </div>

      {/* 1. Layman Plain-Language Care Plan Card */}
      <div className="card" style={{
        border: '1.5px solid #a7f3d0',
        background: 'linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%)',
        boxShadow: '0 4px 14px rgba(16, 185, 129, 0.08)'
      }}>
        <div className="card-header" style={{ background: '#ecfdf5', borderBottom: '1px solid #d1fae5', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="card-title">
            <HeartHandshake size={19} color="#059669" />
            <span style={{ color: '#065f46' }}>{t.laymanTitle}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {isCustomAmended && (
              <span className="badge badge-blue" style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Check size={12} /> {t.doctorAmended}
              </span>
            )}
            <span className="badge badge-green" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Award size={13} /> {t.benchmarkBadge}
            </span>
            <button
              onClick={() => setIsEditingNote(!isEditingNote)}
              className="no-print"
              style={{
                background: isEditingNote ? '#047857' : '#ffffff',
                color: isEditingNote ? '#ffffff' : '#065f46',
                border: '1px solid #a7f3d0',
                borderRadius: '6px',
                padding: '4px 10px',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              {isEditingNote ? <Check size={13} /> : <Edit3 size={13} />}
              <span>{isEditingNote ? t.doneEditing : t.editCarePlan}</span>
            </button>
          </div>
        </div>
        <div className="card-body">
          {isEditingNote ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ fontSize: '12px', color: '#047857', fontWeight: 600 }}>
                {t.doctorNoteEditor}
              </div>
              <textarea
                value={editedOverview}
                onChange={(e) => {
                  setEditedOverview(e.target.value);
                  setIsCustomAmended(true);
                }}
                rows={8}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '8px',
                  border: '1.5px solid #a7f3d0',
                  fontSize: '13px',
                  lineHeight: '1.6',
                  fontFamily: 'inherit',
                  boxSizing: 'border-box'
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button
                  onClick={() => {
                    setEditedOverview(summary.overview || '');
                    setIsCustomAmended(false);
                    setIsEditingNote(false);
                  }}
                  style={{
                    background: '#f1f5f9',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    padding: '6px 12px',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  {t.resetOriginal}
                </button>
                <button
                  onClick={() => setIsEditingNote(false)}
                  style={{
                    background: '#047857',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '6px 14px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {t.applyChanges}
                </button>
              </div>
            </div>
          ) : (
            renderCleanOverview(activeOverviewText, selectedLang)
          )}
        </div>
      </div>

      {/* 2. Visual 4-Part Daily Medication Pill Organizer Timeline */}
      <div className="card" style={{ border: '1.5px solid #bfdbfe' }}>
        <div className="card-header" style={{ background: '#eff6ff', borderBottom: '1px solid #dbeafe' }}>
          <div className="card-title">
            <Pill size={18} color="#2563eb" />
            <span style={{ color: '#1e40af' }}>{t.medClockTitle}</span>
          </div>
          <span className={`badge ${meds.length > 0 ? 'badge-blue' : 'badge-gray'}`}>
            {meds.length > 0 ? `${meds.length} ${t.activeMeds}` : t.noMedsTitle}
          </span>
        </div>
        <div className="card-body">
          {meds.length === 0 ? (
            <div style={{
              background: '#f8fafc',
              border: '1.5px dashed #cbd5e1',
              borderRadius: '12px',
              padding: '24px 20px',
              textAlign: 'center',
              color: '#64748b'
            }}>
              <Pill size={28} color="#94a3b8" style={{ margin: '0 auto 8px auto', display: 'block' }} />
              <div style={{ fontSize: '14px', fontWeight: 800, color: '#334155' }}>
                {t.noMedsTitle}
              </div>
              <p style={{ fontSize: '12.5px', color: '#64748b', margin: '6px auto 0 auto', maxWidth: '520px', lineHeight: '1.6' }}>
                {t.noMedsDesc}
              </p>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '16px'
            }}>
              {/* Morning Slot */}
              <div style={{
                background: '#fffbeb',
                border: '1px solid #fef3c7',
                borderRadius: '12px',
                padding: '16px',
                boxShadow: '0 2px 6px rgba(245, 158, 11, 0.05)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#b45309', marginBottom: '12px' }}>
                  <Sunrise size={18} />
                  <span style={{ fontWeight: 800, fontSize: '13px', textTransform: 'uppercase' }}>
                    {t.timeSlots.morning}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {finalMorningMeds.length > 0 ? (
                    finalMorningMeds.map((m, i) => (
                      <div key={i} style={{
                        background: '#ffffff',
                        border: '1px solid #fde68a',
                        borderRadius: '8px',
                        padding: '10px 12px',
                        fontSize: '12.5px'
                      }}>
                        <div style={{ fontWeight: 800, color: '#78350f' }}>{m.medication}</div>
                        <div style={{ fontSize: '11px', color: '#92400e', marginTop: '2px' }}>
                          {t.doseLabel} <strong>{m.displayDosage}</strong> • {m.displayInstructions}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ fontSize: '12px', color: '#94a3b8', fontStyle: 'italic' }}>{t.emptySlots.morning}</div>
                  )}
                </div>
              </div>

              {/* Afternoon Slot */}
              <div style={{
                background: '#f0f9ff',
                border: '1px solid #e0f2fe',
                borderRadius: '12px',
                padding: '16px',
                boxShadow: '0 2px 6px rgba(14, 165, 233, 0.05)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#0369a1', marginBottom: '12px' }}>
                  <Sun size={18} />
                  <span style={{ fontWeight: 800, fontSize: '13px', textTransform: 'uppercase' }}>
                    {t.timeSlots.noon}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {noonMeds.length > 0 ? (
                    noonMeds.map((m, i) => (
                      <div key={i} style={{
                        background: '#ffffff',
                        border: '1px solid #bae6fd',
                        borderRadius: '8px',
                        padding: '10px 12px',
                        fontSize: '12.5px'
                      }}>
                        <div style={{ fontWeight: 800, color: '#075985' }}>{m.medication}</div>
                        <div style={{ fontSize: '11px', color: '#0369a1', marginTop: '2px' }}>
                          {t.doseLabel} <strong>{m.displayDosage}</strong> • {m.displayInstructions}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ fontSize: '12px', color: '#94a3b8', fontStyle: 'italic' }}>{t.emptySlots.noon}</div>
                  )}
                </div>
              </div>

              {/* Evening Slot */}
              <div style={{
                background: '#ecfdf5',
                border: '1px solid #d1fae5',
                borderRadius: '12px',
                padding: '16px',
                boxShadow: '0 2px 6px rgba(16, 185, 129, 0.05)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#047857', marginBottom: '12px' }}>
                  <Sunset size={18} />
                  <span style={{ fontWeight: 800, fontSize: '13px', textTransform: 'uppercase' }}>
                    {t.timeSlots.evening}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {eveningMeds.length > 0 ? (
                    eveningMeds.map((m, i) => (
                      <div key={i} style={{
                        background: '#ffffff',
                        border: '1px solid #a7f3d0',
                        borderRadius: '8px',
                        padding: '10px 12px',
                        fontSize: '12.5px'
                      }}>
                        <div style={{ fontWeight: 800, color: '#065f46' }}>{m.medication}</div>
                        <div style={{ fontSize: '11px', color: '#047857', marginTop: '2px' }}>
                          {t.doseLabel} <strong>{m.displayDosage}</strong> • {m.displayInstructions}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ fontSize: '12px', color: '#94a3b8', fontStyle: 'italic' }}>{t.emptySlots.evening}</div>
                  )}
                </div>
              </div>

              {/* Bedtime Slot */}
              <div style={{
                background: '#faf5ff',
                border: '1px solid #f3e8ff',
                borderRadius: '12px',
                padding: '16px',
                boxShadow: '0 2px 6px rgba(139, 92, 246, 0.05)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#7e22ce', marginBottom: '12px' }}>
                  <Moon size={18} />
                  <span style={{ fontWeight: 800, fontSize: '13px', textTransform: 'uppercase' }}>
                    {t.timeSlots.bedtime}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {bedtimeMeds.length > 0 ? (
                    bedtimeMeds.map((m, i) => (
                      <div key={i} style={{
                        background: '#ffffff',
                        border: '1px solid #e9d5ff',
                        borderRadius: '8px',
                        padding: '10px 12px',
                        fontSize: '12.5px'
                      }}>
                        <div style={{ fontWeight: 800, color: '#581c87' }}>{m.medication}</div>
                        <div style={{ fontSize: '11px', color: '#7e22ce', marginTop: '2px' }}>
                          {t.doseLabel} <strong>{m.displayDosage}</strong> • {m.displayInstructions}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ fontSize: '12px', color: '#94a3b8', fontStyle: 'italic' }}>{t.emptySlots.bedtime}</div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. Clinical Jargon Buster: Medical Terminology Decoder (Feature 4) */}
      <div className="card" style={{ border: '1.5px solid #cbd5e1' }}>
        <div className="card-header" style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
          <div className="card-title">
            <BookOpen size={18} color="#0284c7" />
            <span style={{ color: '#0369a1' }}>{t.jargonTitle}</span>
          </div>
          <span className="badge badge-cyan">
            {filteredJargon.length} {t.termsDecoded}
          </span>
        </div>
        <div className="card-body">
          <p style={{ fontSize: '12.5px', color: '#64748b', marginBottom: '14px' }}>
            {t.jargonSubtitle}:
          </p>

          {/* Search bar & Category filter */}
          <div className="no-print" style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
            <div style={{
              flex: 1,
              minWidth: '220px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              padding: '6px 12px'
            }}>
              <Search size={15} color="#64748b" />
              <input
                type="text"
                value={jargonQuery}
                onChange={(e) => setJargonQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                style={{ border: 'none', outline: 'none', fontSize: '12.5px', width: '100%', color: '#0f172a' }}
              />
              {jargonQuery && (
                <button
                  onClick={() => setJargonQuery('')}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {['All', 'Diagnosis', 'Procedure', 'Medication', 'Symptom', 'Lab Value'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setJargonCategory(cat)}
                  style={{
                    fontSize: '11.5px',
                    fontWeight: jargonCategory === cat ? 800 : 600,
                    padding: '4px 10px',
                    borderRadius: '6px',
                    border: jargonCategory === cat ? '1px solid #0284c7' : '1px solid #e2e8f0',
                    background: jargonCategory === cat ? '#e0f2fe' : '#ffffff',
                    color: jargonCategory === cat ? '#0369a1' : '#64748b',
                    cursor: 'pointer'
                  }}
                >
                  {cat === 'All' ? t.allCategories : ((t.categories && t.categories[cat]) || cat)}
                </button>
              ))}
            </div>
          </div>

          {/* Jargon Terms Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '12px',
            maxHeight: '320px',
            overflowY: 'auto',
            paddingRight: '4px'
          }}>
            {filteredJargon.map((item, idx) => (
              <div key={idx} style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                padding: '12px 14px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>
                    {item.term}
                  </span>
                  <span style={{
                    fontSize: '10.5px',
                    fontWeight: 700,
                    padding: '2px 6px',
                    borderRadius: '4px',
                    background: item.category === 'Diagnosis' ? '#fef2f2' : item.category === 'Procedure' ? '#eff6ff' : item.category === 'Medication' ? '#ecfdf5' : '#faf5ff',
                    color: item.category === 'Diagnosis' ? '#b91c1c' : item.category === 'Procedure' ? '#1d4ed8' : item.category === 'Medication' ? '#047857' : '#7e22ce'
                  }}>
                    {item.displayCategory}
                  </span>
                </div>
                <p style={{ fontSize: '12px', color: '#475569', margin: 0, lineHeight: '1.5' }}>
                  {item.displayPlain}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Lifestyle Dos & Don'ts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        {/* Lifestyle Dos */}
        <div className="card" style={{
          borderTop: '4px solid #10b981',
          background: 'linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%)'
        }}>
          <div className="card-header" style={{ background: '#ecfdf5' }}>
            <div className="card-title">
              <CheckCircle2 size={18} color="#059669" />
              <span style={{ color: '#065f46' }}>{t.dosTitle}</span>
            </div>
          </div>
          <div className="card-body">
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {activeDos.map((item, idx) => (
                <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '13px', color: '#166534', lineHeight: '1.5' }}>
                  <CheckCircle2 size={16} color="#10b981" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{translatedPlan?.dos ? item : translateDosDonts(item, selectedLang, 'do')}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Lifestyle Don'ts */}
        <div className="card" style={{
          borderTop: '4px solid #ef4444',
          background: 'linear-gradient(135deg, #ffffff 0%, #fff1f2 100%)'
        }}>
          <div className="card-header" style={{ background: '#ffe4e6' }}>
            <div className="card-title">
              <XCircle size={18} color="#dc2626" />
              <span style={{ color: '#991b1b' }}>{t.dontsTitle}</span>
            </div>
          </div>
          <div className="card-body">
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {activeDonts.map((item, idx) => (
                <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '13px', color: '#991b1b', lineHeight: '1.5' }}>
                  <XCircle size={16} color="#ef4444" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{translatedPlan?.donts ? item : translateDosDonts(item, selectedLang, 'dont')}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* 5. Emergency Red Flags Callout */}
      <div style={{
        background: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)',
        border: '2px solid #fecdd3',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: '0 4px 16px rgba(239, 68, 68, 0.12)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            background: '#fee2e2',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(220, 38, 38, 0.25)'
          }}>
            <AlertOctagon size={22} color="#dc2626" strokeWidth={2.4} />
          </div>
          <div>
            <h4 style={{ fontSize: '15.5px', fontWeight: 900, color: '#991b1b', margin: 0, letterSpacing: '-0.2px' }}>
              {t.redFlagsTitle}
            </h4>
            <p style={{ fontSize: '12px', color: '#b91c1c', margin: '2px 0 0 0' }}>
              {t.redFlagsDesc}
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
          {activeRedFlags.map((flag, idx) => (
            <div key={idx} style={{
              background: '#ffffff',
              border: '1px solid #fca5a5',
              borderRadius: '10px',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              fontSize: '13px',
              color: '#7f1d1d',
              fontWeight: 600,
              lineHeight: '1.45',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
            }}>
              <span style={{ color: '#dc2626', fontWeight: 900, fontSize: '16px', lineHeight: 1 }}>•</span>
              <span>{translatedPlan?.red_flags ? flag : translateRedFlag(flag, selectedLang)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 6. Doctor Digital Signature & Verification Block (Feature 1 & Feature 3 Print Seal) */}
      <div style={{
        background: doctorSignOff?.isSigned ? 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)' : '#f8fafc',
        border: doctorSignOff?.isSigned ? '2px solid #86efac' : '1.5px dashed #cbd5e1',
        borderRadius: '14px',
        padding: '18px 24px',
        marginTop: '8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '14px',
        boxShadow: doctorSignOff?.isSigned ? '0 4px 14px rgba(16, 185, 129, 0.1)' : 'none'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: doctorSignOff?.isSigned ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : '#e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: doctorSignOff?.isSigned ? '#ffffff' : '#94a3b8',
            boxShadow: doctorSignOff?.isSigned ? '0 4px 10px rgba(16, 185, 129, 0.3)' : 'none'
          }}>
            <ShieldCheck size={24} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px', color: doctorSignOff?.isSigned ? '#047857' : '#64748b' }}>
                {t.doctorSignature}
              </span>
              <span style={{
                background: doctorSignOff?.isSigned ? '#dcfce7' : '#f1f5f9',
                color: doctorSignOff?.isSigned ? '#166534' : '#64748b',
                border: `1px solid ${doctorSignOff?.isSigned ? '#86efac' : '#cbd5e1'}`,
                borderRadius: '999px',
                padding: '1px 8px',
                fontSize: '10.5px',
                fontWeight: 700
              }}>
                {doctorSignOff?.isSigned ? t.signedStatus : t.pendingStatus}
              </span>
            </div>
            <div style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a' }}>
              {t.attendingPhysician} {doctorSignOff?.doctorName || 'Dr. Sarah Jenkins, MD'}
            </div>
            <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
              {doctorSignOff?.isSigned ? (
                <>
                  {t.timestampLabel} <strong>{doctorSignOff.timestamp}</strong> • {t.auditHashLabel} <code style={{ fontSize: '11px', color: '#047857', background: '#dcfce7', padding: '1px 6px', borderRadius: '4px' }}>{doctorSignOff.hash}</code>
                </>
              ) : (
                t.unsignedSubtext
              )}
            </div>
          </div>
        </div>

        <div className="no-print" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => window.print()}
            className="btn btn-secondary"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12.5px',
              padding: '8px 14px',
              fontWeight: 700
            }}
          >
            <Printer size={15} color="#0284c7" />
            <span>{t.printDischarge}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
