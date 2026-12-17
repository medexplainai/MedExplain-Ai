"""
Multilingual Care Plan Translation Engine
Translates patient care plans, medication instructions, lifestyle guidelines, and red flags
into English (en), Spanish (es), Hindi (hi), and Telugu (te).
Uses deterministic clinical phrase translation with optional NVIDIA NIM LLM enhancement.
"""

import os
import re
import json
import urllib.request
from typing import Dict, Any, List


OVERVIEW_PHRASES = {
    "es": [
        (r"Your diagnostic laboratory test panel has been evaluated\.", "Se ha evaluado su panel de pruebas de laboratorio diagnóstico."),
        (r"The analysis reveals elevated lipid parameters \(Total Cholesterol, Direct LDL, and Triglycerides\), active systemic/vascular inflammatory markers \(hs-CRP and Lipoprotein\(a\)\), along with notable vitamin deficiencies \(Vitamin D and Vitamin B-12\)\.",
         "El análisis revela parámetros lipídicos elevados (Colesterol Total, LDL Directo y Triglicéridos), marcadores inflamatorios vasculares activos (hs-CRP y Lipoproteína(a)) y deficiencias notables de vitaminas (Vitamina D y Vitamina B-12)."),
        (r"Key metabolic, renal, and liver markers—including HbA1c, Serum Creatinine, and Electrolytes—remain within standard healthy ranges\.",
         "Los marcadores metabólicos, renales y hepáticos principales—incluidos HbA1c, creatinina sérica y electrolitos—permanecen dentro de los rangos saludables normales."),
        (r"A personalized care plan combining heart-healthy nutrition, daily physical exercise, and physician-supervised vitamin supplementation will support your cardiovascular and metabolic recovery\.",
         "Un plan de cuidado personalizado que combine alimentación saludable para el corazón, ejercicio diario y suplementación vitamínica supervisada por su médico apoyará su recuperación cardiovascular y metabólica."),
        (r"Your medical record indicates that you received clinical care and evaluation for",
         "Su historial médico indica que recibió atención clínica y evaluación por"),
        (r"Our clinical team reviewed your diagnostic results and tailored your care plan to ensure steady recovery\.",
         "Nuestro equipo clínico revisó sus resultados diagnósticos y adaptó su plan de cuidados para garantizar una recuperación constante."),
        (r"Please follow the specific daily guidelines and medication schedule outlined below\.",
         "Siga las pautas diarias específicas y el horario de medicamentos que se detallan a continuación."),
        (r"You were evaluated for a cardiac condition affecting the blood flow to your heart\.",
         "Fue evaluado por una afección cardíaca que afecta el flujo sanguíneo hacia su corazón."),
        (r"A stent was placed to keep the blood vessel open\.",
         "Se colocó un stent para mantener abierto el vaso sanguíneo."),
        (r"Your heart health is being closely monitored\.",
         "Su salud cardíaca está siendo monitoreada de cerca."),
        (r"Taking prescribed medications daily and getting proper rest are essential for your heart recovery\.",
         "Tomar los medicamentos recetados diariamente y descansar adecuadamente son esenciales para la recuperación de su corazón."),
        (r"You experienced an acute neurological event \(stroke\) causing temporary weakness or speech difficulty\.",
         "Experimentó un evento neurológico agudo (accidente cerebrovascular) que causó debilidad temporal o dificultad para hablar."),
        (r"With physical exercises and strict blood pressure monitoring, your brain circulation can continue to stabilize and heal\.",
         "Con ejercicios físicos y monitoreo estricto de la presión arterial, la circulación cerebral puede continuar estabilizándose y sanando."),
        (r"You received specialized medical evaluation in ([^.]+)\.",
         r"Recibió una evaluación médica especializada en \1."),
        (r"You were evaluated by the clinical team regarding your symptoms:",
         "Fue evaluado por el equipo clínico con respecto a sus síntomas:"),
        (r"Diagnostic assessments have been reviewed to establish a safe management plan for your recovery\.",
         "Se revisaron las evaluaciones diagnósticas para establecer un plan de manejo seguro para su recuperación."),
        (r"Your diagnostic findings and clinical indicators have been assessed to support your continued recovery at home\.",
         "Sus hallazgos diagnósticos e indicadores clínicos han sido evaluados para apoyar su recuperación continua en casa."),
        (r"Diagnosis & Condition Overview", "Diagnóstico y Resumen de la Condición"),
        (r"Prescribed Medication Protocol", "Protocolo de Medicación Recetada"),
        (r"Daily Living & Recovery Guidelines", "Pautas para la Vida Diaria y Recuperación"),
        (r"Emergency Warning Symptoms", "Síntomas de Advertencia de Emergencia"),
    ],
    "hi": [
        (r"Your diagnostic laboratory test panel has been evaluated\.", "आपकी डायग्नोस्टिक प्रयोगशाला जांच रिपोर्ट का मूल्यांकन कर लिया गया है।"),
        (r"The analysis reveals elevated lipid parameters \(Total Cholesterol, Direct LDL, and Triglycerides\), active systemic/vascular inflammatory markers \(hs-CRP and Lipoprotein\(a\)\), along with notable vitamin deficiencies \(Vitamin D and Vitamin B-12\)\.",
         "जांच में लिपिड स्तर (टोटल कोलेस्ट्रॉल, डायरेक्ट एलडीएल और ट्राइग्लिसराइड्स) बढ़े हुए पाए गए हैं, साथ ही सूजन के संकेतक (hs-CRP और Lipoprotein(a)) और विटामिन डी व विटामिन बी-12 की कमी देखी गई है।"),
        (r"Key metabolic, renal, and liver markers—including HbA1c, Serum Creatinine, and Electrolytes—remain within standard healthy ranges\.",
         "प्रमुख मेटाबॉलिक, किडनी और लिवर संकेतक—जैसे HbA1c, सीरम क्रिएटिनिन और इलेक्ट्रोलाइट्स—सामान्य स्वस्थ सीमा के भीतर हैं।"),
        (r"A personalized care plan combining heart-healthy nutrition, daily physical exercise, and physician-supervised vitamin supplementation will support your cardiovascular and metabolic recovery\.",
         "हृदय के अनुकूल संतुलित आहार, नियमित व्यायाम और डॉक्टर की देखरेख में विटामिन सप्लीमेंट्स आपके हृदय और चयापचय स्वास्थ्य को बेहतर बनाने में मदद करेंगे।"),
        (r"Your medical record indicates that you received clinical care and evaluation for",
         "आपके मेडिकल रिकॉर्ड के अनुसार आपको निम्नलिखित स्वास्थ्य स्थिति के लिए देखभाल और जांच प्रदान की गई:"),
        (r"Our clinical team reviewed your diagnostic results and tailored your care plan to ensure steady recovery\.",
         "हमारी मेडिकल टीम ने आपकी जांच रिपोर्ट की समीक्षा की है और आपके सुरक्षित स्वास्थ्य लाभ के लिए यह देखभाल योजना तैयार की है।"),
        (r"Please follow the specific daily guidelines and medication schedule outlined below\.",
         "कृपया नीचे दिए गए दैनिक निर्देशों और दवा समय-सारणी का नियमित पालन करें।"),
        (r"You were evaluated for a cardiac condition affecting the blood flow to your heart\.",
         "आपके हृदय में रक्त प्रवाह को प्रभावित करने वाली समस्या के लिए आपकी जांच की गई।"),
        (r"A stent was placed to keep the blood vessel open\.",
         "रक्त वाहिका को खुला रखने के लिए एक स्टेंट लगाया गया है।"),
        (r"Your heart health is being closely monitored\.",
         "आपके हृदय स्वास्थ्य की निरंतर निगरानी की जा रही है।"),
        (r"Taking prescribed medications daily and getting proper rest are essential for your heart recovery\.",
         "प्रतिदिन निर्धारित दवाएं लेना और पर्याप्त आराम करना आपके हृदय की रिकवरी के लिए अत्यंत आवश्यक है।"),
        (r"You experienced an acute neurological event \(stroke\) causing temporary weakness or speech difficulty\.",
         "आपको एक तीव्र न्यूरोलॉजिकल स्थिति (स्ट्रोक) हुई थी जिससे अस्थायी कमजोरी या बोलने में कठिनाई हुई।"),
        (r"With physical exercises and strict blood pressure monitoring, your brain circulation can continue to stabilize and heal\.",
         "नियमित व्यायाम और रक्तचाप की सख्त निगरानी से मस्तिष्क का रक्त संचार स्थिर होकर तेजी से ठीक हो सकता है।"),
        (r"You received specialized medical evaluation in ([^.]+)\.",
         r"आपको \1 विभाग में विशेषज्ञ चिकित्सा मूल्यांकन प्राप्त हुआ।"),
        (r"You were evaluated by the clinical team regarding your symptoms:",
         "मेडिकल टीम ने आपके निम्नलिखित लक्षणों के लिए आपकी जांच की:"),
        (r"Diagnostic assessments have been reviewed to establish a safe management plan for your recovery\.",
         "आपकी सुरक्षित रिकवरी के लिए सभी डायग्नोस्टिक जांचों की समीक्षा करके यह उपचार योजना बनाई गई है।"),
        (r"Your diagnostic findings and clinical indicators have been assessed to support your continued recovery at home\.",
         "घर पर आपके निरंतर स्वास्थ्य सुधार में सहायता के लिए आपकी सभी जांचों और संकेतकों का आकलन किया गया है।"),
        (r"Diagnosis & Condition Overview", "निदान एवं स्वास्थ्य स्थिति सारांश"),
        (r"Prescribed Medication Protocol", "निर्धारित दवा उपचार प्रोटोकॉल"),
        (r"Daily Living & Recovery Guidelines", "दैनिक जीवन एवं स्वास्थ्य लाभ नियम"),
        (r"Emergency Warning Symptoms", "आपातकालीन गंभीर चेतावनी संकेत"),
    ],
    "te": [
        (r"Your diagnostic laboratory test panel has been evaluated\.", "మీ డయాగ్నొస్టిక్ ప్రయోగశాల పరీక్షా నివేదిక పూర్తిగా పరిశీలించబడింది."),
        (r"The analysis reveals elevated lipid parameters \(Total Cholesterol, Direct LDL, and Triglycerides\), active systemic/vascular inflammatory markers \(hs-CRP and Lipoprotein\(a\)\), along with notable vitamin deficiencies \(Vitamin D and Vitamin B-12\)\.",
         "ఈ విశ్లేషణలో కొవ్వు శాతాలు (మొత్తం కొలెస్ట్రాల్, LDL మరియు ట్రైగ్లిజరైడ్స్) ఎక్కువగా ఉన్నాయని, వాపు సూచికలు (hs-CRP, Lipoprotein(a)) పెరిగాయని, మరియు విటమిన్ D, విటమిన్ B-12 లోపాలు ఉన్నాయని గుర్తించబడింది."),
        (r"Key metabolic, renal, and liver markers—including HbA1c, Serum Creatinine, and Electrolytes—remain within standard healthy ranges\.",
         "HbA1c, సీరం క్రియాటినిన్ మరియు ఎలక్ట్రోలైట్స్ వంటి ముఖ్యమైన కిడ్నీ, కాలేయ మరియు మెటబాలిక్ పరీక్షలు సాధారణ ఆరోగ్యకరమైన పరిధిలోనే ఉన్నాయి."),
        (r"A personalized care plan combining heart-healthy nutrition, daily physical exercise, and physician-supervised vitamin supplementation will support your cardiovascular and metabolic recovery\.",
         "గుండెకు మేలు చేసే ఆహారం, రోజూ నడక/వ్యాయామం మరియు వైద్యుల పర్యవేక్షణలో విటమిన్ మందులు తీసుకోవడం మీ గుండె మరియు ఆరోగ్య పునరుద్ధరణకు తోడ్పడతాయి."),
        (r"Your medical record indicates that you received clinical care and evaluation for",
         "మీ వైద్య నివేదిక ప్రకారం మీరు క్రింది ఆరోగ్య సమస్య కోసం చికిత్స మరియు పరీక్షలు పొందారు:"),
        (r"Our clinical team reviewed your diagnostic results and tailored your care plan to ensure steady recovery\.",
         "మా వైద్య బృందం మీ పరీక్షా ఫలితాలను పరిశీలించి, మీరు త్వరగా కోలుకోవడానికి తగిన సంరక్షణ ప్రణాళికను రూపొందించింది."),
        (r"Please follow the specific daily guidelines and medication schedule outlined below\.",
         "దయచేసి క్రింద ఇవ్వబడిన రోజువారీ సూచనలు మరియు మందుల సమయ పట్టికను తప్పకుండా పాటించండి."),
        (r"You were evaluated for a cardiac condition affecting the blood flow to your heart\.",
         "మీ గుండెకు రక్త ప్రసరణను ప్రభావితం చేసే సమస్యపై మీకు వైద్య పరీక్షలు నిర్వహించబడ్డాయి."),
        (r"A stent was placed to keep the blood vessel open\.",
         "రక్తనాళాన్ని తెరిచి ఉంచడానికి స్టెంట్ అమర్చబడింది."),
        (r"Your heart health is being closely monitored\.",
         "మీ గుండె ఆరోగ్యాన్ని వైద్యులు నిరంతరం పర్యవేక్షిస్తున్నారు."),
        (r"Taking prescribed medications daily and getting proper rest are essential for your heart recovery\.",
         "సూచించిన మందులను ప్రతిరోజూ క్రమం తప్పకుండా వేసుకోవడం మరియు తగినంత విశ్రాంతి తీసుకోవడం మీ గుండె ఆరోగ్యానికి ఎంతో అవసరం."),
        (r"You experienced an acute neurological event \(stroke\) causing temporary weakness or speech difficulty\.",
         "మీకు తాత్కాలిక బలహీనత లేదా మాట తడబాటు కలిగించే నాడీ సంబంధిత సమస్య (స్ట్రోక్) సంభవించింది."),
        (r"With physical exercises and strict blood pressure monitoring, your brain circulation can continue to stabilize and heal\.",
         "రోజువారీ ఫిజియోథెరపీ వ్యాయామాలు మరియు రక్తపోటు (BP) నియంత్రణతో మెదడులో రక్త ప్రసరణ క్రమంగా మెరుగుపడుతుంది."),
        (r"You received specialized medical evaluation in ([^.]+)\.",
         r"మీరు \1 విభాగంలో ప్రత్యేక వైద్య పరీక్షలు పొందారు."),
        (r"You were evaluated by the clinical team regarding your symptoms:",
         "మీ క్రింది లక్షణాల గురించి వైద్య బృందం మిమ్మల్ని పరీక్షించింది:"),
        (r"Diagnostic assessments have been reviewed to establish a safe management plan for your recovery\.",
         "మీ సురక్షిత కోలుకోవడం కోసం అన్ని డయాగ్నొస్టిక్ పరీక్షలను పరిశీలించి చికిత్సా ప్రణాళిక సిద్ధం చేయబడింది."),
        (r"Your diagnostic findings and clinical indicators have been assessed to support your continued recovery at home\.",
         "మీరు ఇంటి వద్ద నిరంతరం కోలుకోవడానికి సహాయపడేలా మీ వైద్య ఫలితాలు మరియు సూచికలు పరిశీలించబడ్డాయి."),
        (r"Diagnosis & Condition Overview", "రోగ నిర్ధారణ & ఆరోగ్య పరిస్థితి సారాంశం"),
        (r"Prescribed Medication Protocol", "సూచించిన మందుల ప్రణాళిక"),
        (r"Daily Living & Recovery Guidelines", "రోజువారీ జీవనం & రికవరీ నియమాలు"),
        (r"Emergency Warning Symptoms", "అత్యవసర హెచ్చరిక లక్షణాలు"),
    ],
}

RULE_ITEM_TRANSLATIONS = {
    "es": {
        "mediterranean diet": "Adopte una dieta mediterránea saludable para el corazón rica en fibra soluble (avena, legumbres, verduras) para reducir el colesterol LDL y total.",
        "30 minutes of moderate aerobic": "Realice 30 minutos de ejercicio cardiovascular aeróbico moderado (como caminata rápida) 5 días a la semana.",
        "vitamin d3": "Consulte a su médico sobre la suplementación terapéutica oral de Vitamina D3 y Vitamina B-12.",
        "2 to 2.5 liters": "Beba de 2 a 2.5 litros de agua limpia al día para apoyar la filtración renal y el equilibrio metabólico.",
        "6 to 8 glasses": "Beba de 6 a 8 vasos de agua al día, salvo que su médico indique restricción de líquidos.",
        "same time each day": "Tome todos los medicamentos a la misma hora cada día usando un pastillero semanal.",
        "fresh vegetables": "Consuma abundantes verduras frescas, granos integrales y proteínas magras (pollo, pescado, legumbres).",
        "7 to 8 hours of sleep": "Descanse y duerma de 7 a 8 horas cada noche para favorecer la recuperación del cuerpo.",
        "fried foods": "Evite alimentos fritos, grasas trans comerciales, productos de panadería procesados y grasas animales saturadas.",
        "smoking": "Evite estrictamente fumar tabaco y el consumo excesivo de alcohol, ya que agravan la inflamación vascular.",
        "sedentary": "No permanezca sentado por horas continuas; realice pausas breves para caminar cada hora.",
        "unverified high-dose": "No inicie suplementos de dosis altas ni medicamentos sin orientación médica profesional.",
        "stop taking blood-thinning": "NO suspenda repentinamente los medicamentos anticoagulantes sin consultar antes a su médico.",
        "heavily salted": "Evite alimentos enlatados muy salados, botanas fritas y carnes frías procesadas.",
        "heavy lifting": "NO levante objetos pesados (>5 kg) ni haga ejercicio intenso hasta la aprobación médica.",
        "smoke or consume alcohol": "NO fume ni consuma alcohol durante su período de recuperación.",
        "chest, neck, jaw": "Opresión, presión o dolor repentino en el pecho que se irradia al cuello, mandíbula o brazo izquierdo.",
        "numbness or drooping": "Entumecimiento repentino o caída en un lado del rostro, o debilidad súbita en brazo o pierna.",
        "difficulty speaking": "Dificultad para hablar, palabras arrastradas o confusión repentina al comprender el habla.",
        "shortness of breath while resting": "Falta de aire en reposo, mareos intensos, sensación de desmayo o aturdimiento.",
        "fever above": "Fiebre superior a 38.3°C (101°F), vómitos continuos o hinchazón repentina en las piernas.",
        "walk 20-30": "Camine de 20 a 30 minutos al día en terreno plano una vez aprobado por el médico.",
        "take prescribed antiplatelet": "Tome la terapia antiplaquetaria recetada diariamente sin interrupción.",
        "take blood pressure": "Tome los medicamentos para la presión arterial y el colesterol exactamente como se le recetó.",
        "heart-healthy": "Adopte una dieta saludable para el corazón baja en sodio, con verduras frescas y proteínas magras.",
        "monitor and log": "Monitoree y registre su presión arterial y pulso en reposo todas las mañanas.",
        "cardiac rehab": "Asista a las sesiones ambulatorias programadas de rehabilitación cardíaca.",
        "discontinue or skip": "No suspenda ni omita ninguna pastilla anticoagulante bajo ninguna circunstancia.",
        "excessive sodium": "No consuma sodio en exceso (mantenga la ingesta por debajo de 2,000 mg al día).",
        "nsaids": "No tome antiinflamatorios (como ibuprofeno) sin la autorización de su médico.",
        "chest pain": "Dolor, presión o pesadez en el pecho recurrente o que se extiende al brazo/cuello.",
        "shortness of breath": "Falta de aire repentina, asfixia o incapacidad para respirar acostado.",
        "facial droop": "Aparición repentina de caída facial, debilidad en un brazo o dificultad para hablar.",
        "dizziness": "Mareos intensos, desmayos o pérdida del conocimiento.",
        "bleeding": "Sangrado incontrolable, heces negras alquitranadas o tos con sangre.",
        "fever": "Fiebre persistente superior a 38.3°C (101°F) o escalofríos."
    },
    "hi": {
        "mediterranean diet": "एलडीएल और कुल कोलेस्ट्रॉल को कम करने के लिए घुलनशील फाइबर (ओट्स, दालें, हरी सब्जियां) से भरपूर हृदय-अनुकूल आहार अपनाएं।",
        "30 minutes of moderate aerobic": "सप्ताह में 5 दिन कम से कम 30 मिनट तेज चलने जैसा मध्यम एरोबिक व्यायाम करें।",
        "vitamin d3": "चिकित्सकीय सलाह के अनुसार विटामिन D3 और विटामिन B-12 सप्लीमेंट्स लेने के बारे में डॉक्टर से परामर्श करें।",
        "2 to 2.5 liters": "किडनी और मेटाबॉलिज्म को स्वस्थ रखने के लिए प्रतिदिन 2 से 2.5 लीटर स्वच्छ पानी पिएं।",
        "6 to 8 glasses": "जब तक डॉक्टर द्वारा तरल पदार्थ सीमित न किए गए हों, प्रतिदिन 6 से 8 गिलास पानी पिएं।",
        "same time each day": "साप्ताहिक पिल ऑर्गनाइज़र का उपयोग करके सभी दवाएं प्रतिदिन एक ही तय समय पर लें।",
        "fresh vegetables": "ताजी सब्जियां, साबुत अनाज और कम वसा वाला प्रोटीन (दालें, मछली, अंडे/पनीर) खाएं।",
        "7 to 8 hours of sleep": "शरीर के जल्दी स्वस्थ होने के लिए हर रात 7 से 8 घंटे की पूरी नींद और आराम लें।",
        "fried foods": "तले हुए भोजन, ट्रांस-फैट, बेकरी उत्पादों और अधिक संतृप्त वसा (saturated fats) से परहेज करें।",
        "smoking": "धूम्रपान, तंबाकू और अत्यधिक शराब से पूरी तरह बचें, क्योंकि ये रक्त वाहिकाओं में सूजन बढ़ाते हैं।",
        "sedentary": "लगातार कई घंटों तक एक ही जगह न बैठें; हर घंटे थोड़ी देर टहलने का नियम बनाएं।",
        "unverified high-dose": "डॉक्टर की सलाह के बिना कोई भी अनियंत्रित सप्लीमेंट या लिपिड दवा शुरू न करें।",
        "stop taking blood-thinning": "अपने डॉक्टर से पूछे बिना खून पतला करने वाली दवाएं अचानक बिल्कुल बंद न करें।",
        "heavily salted": "अधिक नमक वाले डिब्बाबंद खाद्य पदार्थ, तले हुए स्नैक्स और प्रोसेस्ड मीट से बचें।",
        "heavy lifting": "फॉलो-अप में डॉक्टर की अनुमति मिलने तक भारी वजन (>5 किग्रा) न उठाएं और कठिन व्यायाम न करें।",
        "smoke or consume alcohol": "रिकवरी के दौरान धूम्रपान या शराब का सेवन बिल्कुल न करें।",
        "chest, neck, jaw": "सीने में अचानक जकड़न, दबाव या दर्द जो गर्दन, जबड़े या बाएं हाथ तक फैले।",
        "numbness or drooping": "चेहरे के एक तरफ अचानक सुन्नपन या टेढ़ापन, या हाथ/पैर में अचानक कमजोरी।",
        "difficulty speaking": "बोलने में कठिनाई, आवाज लड़खड़ाना या अचानक बात समझने में भ्रम होना।",
        "shortness of breath while resting": "आराम करते समय सांस फूलना, चक्कर आना, बेहोशी जैसा महसूस होना।",
        "fever above": "101°F (38.3°C) से अधिक बुखार, लगातार उल्टी या पैरों में अचानक सूजन आना।",
        "walk 20-30": "डॉक्टर की अनुमति मिलने के बाद समतल जमीन पर रोजाना 20-30 मिनट टहलें।",
        "take prescribed antiplatelet": "निर्धारित रक्त पतला करने वाली दवाएं बिना किसी रुकावट के प्रतिदिन लें।",
        "take blood pressure": "रक्तचाप और कोलेस्ट्रॉल की दवाएं ठीक उसी तरह लें जैसे डॉक्टर ने बताई हैं।",
        "heart-healthy": "ताजी सब्जियों और कम नमक वाला हृदय-अनुकूल पौष्टिक आहार अपनाएं।",
        "monitor and log": "हर सुबह अपने घर पर रक्तचाप (BP) और नाड़ी की गति मापें और नोट करें।",
        "cardiac rehab": "निर्धारित कार्डियक पुनर्वास सत्रों में नियमित रूप से भाग लें।",
        "discontinue or skip": "किसी भी परिस्थिति में रक्त पतला करने वाली गोलियां बंद न करें और न ही छोड़ें।",
        "excessive sodium": "भोजन में अधिक नमक का सेवन न करें (प्रतिदिन 2,000 मिलीग्राम से कम रखें)।",
        "nsaids": "डॉक्टर की सलाह के बिना दर्द निवारक दवाएं (जैसे इबुप्रोफेन) बिल्कुल न लें।",
        "chest pain": "सीने में अचानक तेज दर्द, भारीपन या दबाव जो बाएं हाथ, जबड़े या पीठ तक फैले।",
        "shortness of breath": "अचानक सांस फूलना, दम घुटना या लेटने पर सांस लेने में कठिनाई होना।",
        "facial droop": "चेहरे का अचानक टेढ़ा होना, एक तरफ हाथ में कमजोरी या बोलने में लड़खड़ाहट।",
        "dizziness": "अत्यधिक चक्कर आना, बेहोशी या आंखों के सामने अंधेरा छा जाना।",
        "bleeding": "लगातार खून बहना, काले रंग का मल आना या खांसी में खून आना।",
        "fever": "लगातार 101°F (38.3°C) से अधिक बुखार या कंपकंपी होना।"
    },
    "te": {
        "mediterranean diet": "LDL మరియు మొత్తం కొలెస్ట్రాల్ తగ్గించడానికి ఓట్స్, పప్పులు మరియు ఆకుకూరలు వంటి పీచుపదార్థం (ఫైబర్) అధికంగా ఉన్న గుండెకు మేలు చేసే ఆహారం తీసుకోండి.",
        "30 minutes of moderate aerobic": "వారానికి 5 రోజులు కనీసం 30 నిమిషాల పాటు చురుకైన నడక వంటి మితమైన వ్యాయామం చేయండి.",
        "vitamin d3": "వైద్యుల సలహా మేరకు విటమిన్ D3 మరియు విటమిన్ B-12 సప్లిమెంట్లు వాడటంపై సంప్రదించండి.",
        "2 to 2.5 liters": "కిడ్నీల పనితీరు మరియు జీవక్రియ సక్రమంగా ఉండటానికి రోజుకు 2 నుండి 2.5 లీటర్ల స్వచ్ఛమైన నీరు త్రాగండి.",
        "6 to 8 glasses": "వైద్యులు ద్రవాలను తగ్గించమని చెప్పకపోతే రోజుకు 6 నుండి 8 గ్లాసుల నీరు త్రాగండి.",
        "same time each day": "మందుల బాక్స్ (pill organizer) ఉపయోగించి ప్రతిరోజూ ఒకే సమయానికి అన్ని మందులు వేసుకోండి.",
        "fresh vegetables": "తాజా కూరగాయలు, తృణధాన్యాలు మరియు ప్రోటీన్ అధికంగా ఉన్న సమతుల్య ఆహారం తీసుకోండి.",
        "7 to 8 hours of sleep": "శరీరం త్వరగా కోలుకోవడానికి ప్రతి రాత్రి 7 నుండి 8 గంటల పాటు తగిన నిద్ర మరియు విశ్రాంతి తీసుకోండి.",
        "fried foods": "వేయించిన పదార్థాలు, ట్రాన్స్-ఫ్యాట్స్, బేకరీ ఐటమ్స్ మరియు అధిక కొవ్వు ఉన్న ఆహారాలకు దూరంగా ఉండండి.",
        "smoking": "ధూమపానం, పొగాకు ఉత్పత్తులు మరియు మద్యపానాన్ని పూర్తిగా మానుకోండి; ఇవి రక్తనాళాల వాపును పెంచుతాయి.",
        "sedentary": "గంటల తరబడి కదలకుండా ఒకే చోట కూర్చోకండి; ప్రతి గంటకు కొద్దిసేపు నడవండి.",
        "unverified high-dose": "వైద్యుల సలహా లేకుండా అధిక మోతాదు సప్లిమెంట్లు లేదా మందులు సొంతంగా ప్రారంభించవద్దు.",
        "stop taking blood-thinning": "మీ వైద్యుని సంప్రదించకుండా రక్తాన్ని పలుచబరిచే (blood thinners) మందులను అకస్మాత్తుగా ఆపవద్దు.",
        "heavily salted": "ఉప్పు ఎక్కువగా ఉండే ప్యాకేజ్డ్ ఆహారాలు, వేయించిన స్నాక్స్ మరియు నిల్వ పదార్థాలకు దూరంగా ఉండండి.",
        "heavy lifting": "తదుపరి పరీక్షలో వైద్యులు అనుమతించే వరకు బరువులు (>5 కిలోలు) ఎత్తడం లేదా కఠిన వ్యాయామం చేయవద్దు.",
        "smoke or consume alcohol": "కోలుకునే సమయంలో పొగత్రాగడం లేదా మద్యం సేవించడం పూర్తిగా మానుకోండి.",
        "chest, neck, jaw": "ఛాతీలో అకస్మాత్తుగా బిగుతుగా పట్టేయడం, ఒత్తిడి లేదా మెడ, దవడ, ఎడమ చేయి వైపుకు వ్యాపించే నొప్పి.",
        "numbness or drooping": "ముఖం ఒక వైపు అకస్మాత్తుగా తిమ్మిరిగా ఉండటం లేదా వంగిపోవడం, లేదా చేయి/కాలు బలహీనపడటం.",
        "difficulty speaking": "మాట్లాడటంలో ఇబ్బంది, మాట తడబడటం లేదా ఇతరుల మాటలు అర్థం చేసుకోవడంలో అయోమయం.",
        "shortness of breath while resting": "విశ్రాంతి తీసుకుంటున్నప్పుడు కూడా ఆయాసం రావడం, కళ్ళు తిరగడం లేదా స్పృహ తప్పినట్లు అనిపించడం.",
        "fever above": "101°F (38.3°C) కంటే ఎక్కువ జ్వరం, నిరంతర వాంతులు లేదా కాళ్లలో అకస్మాత్తుగా వాపు రావడం.",
        "walk 20-30": "వైద్యుడు అనుమతించిన తర్వాత ప్రతిరోజూ సమతల ప్రదేశంలో 20 నుండి 30 నిమిషాల పాటు నడవండి.",
        "take prescribed antiplatelet": "సూచించిన రక్తం పలుచబరిచే మందులను ఎటువంటి అంతరాయం లేకుండా ప్రతిరోజూ తీసుకోండి.",
        "take blood pressure": "రక్తపోటు మరియు కొలెస్ట్రాల్ మందులను వైద్యుడు సూచించిన విధంగా సరిగ్గా వేసుకోండి.",
        "heart-healthy": "తాజా కూరగాయలు మరియు తక్కువ ఉప్పు ఉన్న గుండెకు ఆరోగ్యకరమైన ఆహారాన్ని తీసుకోండి.",
        "monitor and log": "ప్రతిరోజూ ఉదయం విశ్రాంతి సమయంలో మీ రక్తపోటు (BP) మరియు నాడి వేగాన్ని కొలిచి నమోదు చేయండి.",
        "cardiac rehab": "షెడ్యూల్ చేసిన కార్డియాక్ రిహాబిలిటేషన్ సెషన్లకు క్రమం తప్పకుండా హాజరు కండి.",
        "discontinue or skip": "ఎట్టి పరిస్థితుల్లోనూ రక్తం పలుచబరిచే మందులను ఆపవద్దు లేదా మర్చిపోవద్దు.",
        "excessive sodium": "ఆహారంలో అధిక ఉప్పు (సోడియం) తీసుకోవద్దు (రోజుకు 2,000 మి.గ్రా లోపు ఉంచండి).",
        "nsaids": "మీ వైద్యుని అనుమతి లేకుండా నొప్పి నివారణ మందులు (ఇబుప్రోఫెన్ వంటివి) తీసుకోవద్దు.",
        "chest pain": "ఛాతీలో తిరిగి వచ్చే తీవ్రమైన నొప్పి, బరువు లేదా ఒత్తిడి (ఎడమ చేయి, దవడ లేదా మెడకు వ్యాపించేది).",
        "shortness of breath": "అకస్మాత్తుగా శ్వాస ఆడకపోవడం, ఉక్కిరిబిక్కిరి కావడం లేదా పడుకున్నప్పుడు ఊపిరి అందకపోవడం.",
        "facial droop": "ముఖం ఒక వైపుకు వంగిపోవడం, చేయి బలహీనపడటం లేదా మాట తడబడటం.",
        "dizziness": "తీవ్రమైన తలతిరగడం, మూర్ఛపోవడం లేదా అకస్మాత్తుగా స్పృహ కోల్పోవడం.",
        "bleeding": "ఆగని రక్తస్రావం, నల్లటి మలం లేదా దగ్గులో రక్తం పడటం.",
        "fever": "101°F (38.3°C) కంటే ఎక్కువ జ్వరం లేదా తీవ్రమైన చలి రావడం."
    }
}

SCHEDULE_TRANSLATIONS = {
    "es": [
        ("Morning & Evening (Twice daily)", "Mañana y Noche (Dos veces al día)"),
        ("Morning (08:00 AM - Once daily)", "Mañana (08:00 AM - Una vez al día)"),
        ("Morning (08:00 AM - Before breakfast)", "Mañana (08:00 AM - Antes del desayuno)"),
        ("Morning (08:00 AM - With breakfast)", "Mañana (08:00 AM - Con el desayuno)"),
        ("Morning (07:00 AM - Empty stomach)", "Mañana (07:00 AM - En ayunas)"),
        ("Morning (08:00 AM)", "Mañana (08:00 AM)"),
        ("Afternoon (12:00 PM / As needed for chest pain)", "Tarde (12:00 PM / Según necesidad por dolor de pecho)"),
        ("Afternoon (12:00 PM / As needed for pain)", "Tarde (12:00 PM / Según necesidad por dolor)"),
        ("Afternoon (12:00 PM / As needed)", "Tarde (12:00 PM / Según necesidad)"),
        ("Afternoon (12:00 PM / As needed for symptoms)", "Tarde (12:00 PM / Según síntomas)"),
        ("Evening (06:00 PM - Once daily)", "Noche temprana (06:00 PM - Una vez al día)"),
        ("Bedtime (10:00 PM)", "Antes de dormir (10:00 PM)"),
    ],
    "hi": [
        ("Morning & Evening (Twice daily)", "सुबह और शाम (दिन में दो बार)"),
        ("Morning (08:00 AM - Once daily)", "सुबह (08:00 AM - दिन में एक बार)"),
        ("Morning (08:00 AM - Before breakfast)", "सुबह (08:00 AM - नाश्ते से पहले)"),
        ("Morning (08:00 AM - With breakfast)", "सुबह (08:00 AM - नाश्ते के साथ)"),
        ("Morning (07:00 AM - Empty stomach)", "सुबह (07:00 AM - खाली पेट)"),
        ("Morning (08:00 AM)", "सुबह (08:00 AM)"),
        ("Afternoon (12:00 PM / As needed for chest pain)", "दोपहर (12:00 PM / सीने में दर्द होने पर)"),
        ("Afternoon (12:00 PM / As needed for pain)", "दोपहर (12:00 PM / दर्द होने पर)"),
        ("Afternoon (12:00 PM / As needed)", "दोपहर (12:00 PM / आवश्यकतानुसार)"),
        ("Afternoon (12:00 PM / As needed for symptoms)", "दोपहर (12:00 PM / लक्षणों के अनुसार)"),
        ("Evening (06:00 PM - Once daily)", "शाम (06:00 PM - दिन में एक बार)"),
        ("Bedtime (10:00 PM)", "रात को सोते समय (10:00 PM)"),
    ],
    "te": [
        ("Morning & Evening (Twice daily)", "ఉదయం & సాయంత్రం (రోజుకు రెండుసార్లు)"),
        ("Morning (08:00 AM - Once daily)", "ఉదయం (08:00 AM - రోజుకు ఒకసారి)"),
        ("Morning (08:00 AM - Before breakfast)", "ఉదయం (08:00 AM - అల్పాహారానికి ముందు)"),
        ("Morning (08:00 AM - With breakfast)", "ఉదయం (08:00 AM - అల్పాహారంతో పాటు)"),
        ("Morning (07:00 AM - Empty stomach)", "ఉదయం (07:00 AM - ఖాళీ కడుపుతో)"),
        ("Morning (08:00 AM)", "ఉదయం (08:00 AM)"),
        ("Afternoon (12:00 PM / As needed for chest pain)", "మధ్యాహ్నం (12:00 PM / ఛాతీ నొప్పి వచ్చినప్పుడు)"),
        ("Afternoon (12:00 PM / As needed for pain)", "మధ్యాహ్నం (12:00 PM / నొప్పిగా ఉన్నప్పుడు)"),
        ("Afternoon (12:00 PM / As needed)", "మధ్యాహ్నం (12:00 PM / అవసరమైనప్పుడు)"),
        ("Afternoon (12:00 PM / As needed for symptoms)", "మధ్యాహ్నం (12:00 PM / లక్షణాలను బట్టి)"),
        ("Evening (06:00 PM - Once daily)", "సాయంత్రం (06:00 PM - రోజుకు ఒకసారి)"),
        ("Bedtime (10:00 PM)", "నిద్రపోయే ముందు (10:00 PM)"),
    ]
}

MED_INSTR_TRANSLATIONS = {
    "es": {
        "protect stomach lining": "Tomar con alimentos para proteger el estómago. No omita dosis.",
        "full glass of water": "Tomar con comida y un vaso lleno de agua. No omitir dosis.",
        "manage cholesterol": "Tomar una vez al día antes de acostarse para controlar el colesterol.",
        "heart rate and blood pressure": "Tomar con las comidas para apoyar el ritmo cardíaco y la presión arterial.",
        "dissolve under tongue": "Disolver debajo de la lengua si presenta dolor en el pecho. Llame a emergencias si persiste.",
        "twice daily with meals": "Tomar dos veces al día con las comidas para estabilizar el azúcar en sangre.",
        "empty stomach": "Tomar con el estómago vacío y agua, 30-60 minutos antes del desayuno.",
        "prescribed by your clinician": "Tomar diariamente según lo recetado por su médico con agua.",
        "mild pain": "Tomar cada 6 horas según sea necesario para dolor leve. No exceder 3000 mg/día.",
        "for inflammation": "Tomar una vez al día con alimentos para reducir la inflamación.",
        "breakthrough pain": "Tomar cada 6 horas solo si hay dolor intenso.",
        "wheezing or dyspnea": "1 a 2 inhalaciones cada 4-6 horas según necesidad para sibilancias o falta de aire.",
        "complete full course": "Tomar una vez al día con agua hasta completar todo el tratamiento."
    },
    "hi": {
        "protect stomach lining": "पेट की सुरक्षा के लिए भोजन के साथ लें। कोई भी खुराक न छोड़ें।",
        "full glass of water": "भोजन और एक गिलास पानी के साथ लें। खुराक न छोड़ें।",
        "manage cholesterol": "कोलेस्ट्रॉल नियंत्रित रखने के लिए रात को सोते समय एक बार लें।",
        "heart rate and blood pressure": "दिल की धड़कन और रक्तचाप संतुलित रखने के लिए भोजन के साथ लें।",
        "dissolve under tongue": "सीने में अचानक दर्द होने पर जीभ के नीचे रखें। दर्द बना रहे तो आपातकालीन सहायता लें।",
        "twice daily with meals": "रक्त शर्करा (ब्लड शुगर) नियंत्रित रखने के लिए भोजन के साथ दिन में दो बार लें।",
        "empty stomach": "नाश्ते से 30-60 मिनट पहले खाली पेट एक गिलास पानी के साथ लें।",
        "prescribed by your clinician": "अपने डॉक्टर के निर्देशानुसार प्रतिदिन पानी के साथ लें।",
        "mild pain": "हल्के दर्द के लिए हर 6 घंटे में आवश्यकतानुसार लें। 3000 मिलीग्राम/दिन से अधिक न लें।",
        "for inflammation": "सूजन कम करने के लिए भोजन के साथ दिन में एक बार लें।",
        "breakthrough pain": "केवल गंभीर दर्द होने पर हर 6 घंटे में आवश्यकतानुसार लें।",
        "wheezing or dyspnea": "सांस फूलने या घरघराहट होने पर हर 4-6 घंटे में 1-2 पफ लें।",
        "complete full course": "निर्धारित पूरा कोर्स समाप्त होने तक प्रतिदिन पानी के साथ लें।"
    },
    "te": {
        "protect stomach lining": "కడుపు ఇబ్బంది రాకుండా ఆహారంతో పాటు తీసుకోండి. డోస్ మానవద్దు.",
        "full glass of water": "ఆహారం మరియు ఒక గ్లాసు నీటితో తీసుకోండి. మందులు మానవద్దు.",
        "manage cholesterol": "కొలెస్ట్రాల్ నియంత్రణ కోసం ప్రతిరోజూ రాత్రి నిద్రపోయే ముందు ఒకసారి తీసుకోండి.",
        "heart rate and blood pressure": "గుండె వేగం మరియు రక్తపోటు నియంత్రణకు భోజనంతో పాటు తీసుకోండి.",
        "dissolve under tongue": "ఛాతీ నొప్పి వచ్చినట్లయితే నాలుక క్రింద ఉంచుకోండి. నొప్పి తగ్గకపోతే అత్యవసర సహాయం పొందండి.",
        "twice daily with meals": "రక్తంలో చక్కెర స్థాయి నియంత్రణ కోసం భోజనంతో పాటు రోజుకు రెండుసార్లు తీసుకోండి.",
        "empty stomach": "ఉదయం అల్పాహారానికి 30-60 నిమిషాల ముందు ఖాళీ కడుపుతో గ్లాసు నీటితో తీసుకోండి.",
        "prescribed by your clinician": "మీ వైద్యులు సూచించిన విధంగా ప్రతిరోజూ నీటితో తీసుకోండి.",
        "mild pain": "నొప్పిగా ఉన్నప్పుడు ప్రతి 6 గంటలకు అవసరం మేరకు తీసుకోండి. రోజుకు 3000 mg మించవద్దు.",
        "for inflammation": "వాపు తగ్గడానికి ఆహారంతో పాటు రోజుకు ఒకసారి తీసుకోండి.",
        "breakthrough pain": "తీవ్రమైన నొప్పి ఉన్నప్పుడు మాత్రమే ప్రతి 6 గంటలకు తీసుకోండి.",
        "wheezing or dyspnea": "శ్వాస తీసుకోవడంలో ఇబ్బంది ఉన్నప్పుడు ప్రతి 4-6 గంటలకు 1-2 పఫ్స్ తీసుకోండి.",
        "complete full course": "వైద్యులు సూచించిన కోర్సు పూర్తయ్యే వరకు ప్రతిరోజూ నీటితో తీసుకోండి."
    }
}


class TranslatorEngine:
    def translate_text(self, text: str, lang: str) -> str:
        if not text or lang == "en" or lang not in ("es", "hi", "te"):
            return text
        out = text
        for pat, rep in OVERVIEW_PHRASES.get(lang, []):
            out = re.sub(pat, rep, out, flags=re.IGNORECASE)
        return out

    def translate_rule_item(self, item: str, lang: str) -> str:
        if not item or lang == "en" or lang not in RULE_ITEM_TRANSLATIONS:
            return item
        lower = item.lower()
        for key, val in RULE_ITEM_TRANSLATIONS[lang].items():
            if key in lower:
                return val
        return item

    def translate_schedule(self, sched: str, lang: str) -> str:
        if not sched or lang == "en" or lang not in SCHEDULE_TRANSLATIONS:
            return sched
        for eng, loc in SCHEDULE_TRANSLATIONS[lang]:
            if eng.lower() in sched.lower():
                return loc
        return sched

    def translate_med_instruction(self, instr: str, lang: str) -> str:
        if not instr or lang == "en" or lang not in MED_INSTR_TRANSLATIONS:
            return instr
        lower = instr.lower()
        for key, val in MED_INSTR_TRANSLATIONS[lang].items():
            if key in lower:
                return val
        return instr

    def translate_care_plan(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        lang = (payload.get("language") or "en").lower()
        overview = payload.get("overview", "")
        meds = payload.get("medication_table", [])
        dos = payload.get("dos", [])
        donts = payload.get("donts", [])
        red_flags = payload.get("red_flags", [])

        if lang == "en" or lang not in ("es", "hi", "te"):
            return {
                "language": "en",
                "overview": overview,
                "medication_table": meds,
                "dos": dos,
                "donts": donts,
                "red_flags": red_flags,
            }

        translated_overview = self.translate_text(overview, lang)
        # If overview wasn't already covered by deterministic phrases and NIM key exists, translate via NIM
        if translated_overview == overview and overview.strip():
            nim_key = os.environ.get("NVIDIA_API_KEY", "").strip()
            if nim_key.startswith("nvapi-"):
                lang_names = {"es": "Spanish", "hi": "Hindi", "te": "Telugu"}
                try:
                    prompt = (
                        f"Translate the following medical summary accurately into simple patient-friendly {lang_names[lang]}. "
                        f"Keep all numbers/dosages identical and output ONLY the translated text:\n\n{overview[:1200]}"
                    )
                    req = urllib.request.Request(
                        "https://integrate.api.nvidia.com/v1/chat/completions",
                        data=json.dumps({
                            "model": "meta/llama-3.2-11b-vision-instruct",
                            "messages": [{"role": "user", "content": prompt}],
                            "temperature": 0.1,
                            "max_tokens": 500
                        }).encode("utf-8"),
                        headers={"Content-Type": "application/json", "Authorization": f"Bearer {nim_key}"}
                    )
                    with urllib.request.urlopen(req, timeout=8) as resp:
                        if resp.status == 200:
                            data = json.loads(resp.read().decode("utf-8"))
                            translated_overview = data["choices"][0]["message"]["content"].strip()
                except Exception:
                    pass

        t_meds = []
        for m in meds:
            t_meds.append({
                "medication": m.get("medication", ""),
                "dosage": m.get("dosage", ""),
                "schedule": self.translate_schedule(m.get("schedule", ""), lang),
                "instructions": self.translate_med_instruction(m.get("instructions", ""), lang),
            })

        return {
            "language": lang,
            "overview": translated_overview,
            "medication_table": t_meds,
            "dos": [self.translate_rule_item(x, lang) for x in dos],
            "donts": [self.translate_rule_item(x, lang) for x in donts],
            "red_flags": [self.translate_rule_item(x, lang) for x in red_flags],
        }


translator_engine = TranslatorEngine()
