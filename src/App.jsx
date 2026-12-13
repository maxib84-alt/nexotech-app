import React, { useState, useRef } from 'react';
import {
  Mic, Upload, Square, Play, Wrench, User, Gamepad2, MapPin,
  Phone, Mail, Send, Plus, CheckCircle2, Bell, Search,
  DollarSign, ShieldCheck, Cpu, Camera, Sparkles, RefreshCw
} from 'lucide-react';

export default function NexoTechApp() {
  const [activeTab, setActiveTab] = useState('tecnico');
  const [city, setCity] = useState('Buenos Aires, AR');

  const [laborRates, setLaborRates] = useState([
    { id: 1, service: 'Hora Técnica / Diagnóstico', price: 25 },
    { id: 2, service: 'Instalación Cámara IP / CCTV (por boca)', price: 45 },
    { id: 3, service: 'Armado y Configuración PC Gamer / Workstation', price: 60 },
    { id: 4, service: 'Cableado Estructurado Cat 6 (por puesto)', price: 35 },
  ]);
  const [percentIncrease, setPercentIncrease] = useState(10);

  const [productsDB] = useState([
    { id: 1, name: 'Cámara IP PoE 4MP Exterior', myCost: 68, bestMarketPrice: 61, bestStore: 'DistriTech Mayorista' },
    { id: 2, name: 'Cable UTP Cat 6 Exterior (Bobina 100m)', myCost: 55, bestMarketPrice: 49, bestStore: 'RedesSur' },
    { id: 3, name: 'SSD NVMe 1TB PCIe 4.0', myCost: 75, bestMarketPrice: 69, bestStore: 'HardStore Online' },
    { id: 4, name: 'Switch Gigabit 8 Puertos PoE', myCost: 82, bestMarketPrice: 76, bestStore: 'NetGlobal' },
  ]);

  const [clientsDB, setClientsDB] = useState([
    { id: 1, name: 'Estudio Contable Méndez', email: 'administracion@estudiomendez.com', notes: 'Red 12 puestos + Servidor' },
    { id: 2, name: 'Martín Gómez', email: 'mgomez.dev@gmail.com', notes: 'PC Edición Video' },
    { id: 3, name: 'Depósito Logística Sur', email: 'compras@logisticasur.com', notes: '8 Cámaras IP + NVR' },
  ]);
  const [selectedClientEmail, setSelectedClientEmail] = useState('administracion@estudiomendez.com');
  const [newClientName, setNewClientName] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');

  // --- ESTADO: AUDIO REAL ---
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [audioFileName, setAudioFileName] = useState('');
  const [audioUrl, setAudioUrl] = useState(null);
  const [audioBlobData, setAudioBlobData] = useState(null);
  const [audioMimeType, setAudioMimeType] = useState('audio/webm');
  const [isProcessingAI, setIsProcessingAI] = useState(false);
  const [aiError, setAiError] = useState('');
  const [generatedQuote, setGeneratedQuote] = useState(null);
  const [emailSentToast, setEmailSentToast] = useState(false);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);

  // --- ESTADO: CLIENTE / DIY ---
  const [clientModeType, setClientModeType] = useState('diy');
  const [clientProjectResult, setClientProjectResult] = useState(null);

  // --- ESTADO: RADAR GAMING ---
  const [gamingFilter, setGamingFilter] = useState('todos');
  const [alertSubscribed, setAlertSubscribed] = useState([1]);

  const gamesList = [
    {
      id: 1,
      title: 'GTA VI - Edición Estándar & Coleccionista',
      platform: 'PS5 / Xbox Series X',
      format: 'Físico y Digital',
      status: 'Preventa Abierta - Alerta Stock',
      pcCheck: 'Consolas Next-Gen (PC próximamente)',
      cheapestStore: 'GameZone Local ($69.99 USD)',
    },
    {
      id: 2,
      title: 'Cyberpunk: Orion Project',
      platform: 'PC / PS5 / Xbox',
      format: 'Digital (Steam / Epic)',
      status: 'Nuevo Anuncio + Requisitos',
      pcCheck: 'Requiere RTX 4070 / RX 7800 XT para Ultra',
      cheapestStore: 'Steam Regional ($44.99 USD)',
    },
    {
      id: 3,
      title: 'Elden Ring: Shadow Complete Physical',
      platform: 'PS5 / PC',
      format: 'Físico en Caja',
      status: 'Recién Llegado a Tiendas',
      pcCheck: 'Tu perfil guardado lo corre en Alto (60 FPS)',
      cheapestStore: 'MegaGames Centro ($54.00 USD)',
    },
  ];

  // --- ESTADO: GUÍA LOCAL ---
  const localDirectory = [
    {
      id: 1,
      name: 'Ing. Lucas Fernández - Redes & CCTV',
      category: 'Técnico Verificado',
      city: 'Buenos Aires, AR',
      phone: '+5491155551234',
      displayPhone: '+54 9 11 5555-1234',
      badge: 'Guardia 24hs',
      rating: '4.9 (48 trabajos)',
      specialty: 'Cámaras IP, Cableado Estructurado, Servidores',
    },
    {
      id: 2,
      name: 'Patagonia Hardware & Gaming',
      category: 'Negocio / Stock Físico',
      city: 'Neuquén, AR',
      phone: '+5492994448899',
      displayPhone: '+54 9 299 444-8899',
      badge: 'Stock Juegos Físicos y GPUs',
      rating: '4.8 (112 reseñas)',
      specialty: 'Armado PC Gamer, Consolas, Repuestos en el acto',
    },
    {
      id: 3,
      name: 'Manhattan Fast IT & Custom Rigs',
      category: 'Técnico & Tienda',
      city: 'New York, US',
      phone: '+12125550199',
      displayPhone: '+1 (212) 555-0199',
      badge: 'Same-Day Service',
      rating: '5.0 (89 reviews)',
      specialty: 'Custom PCs, Ubiquiti Networks, Security Cameras',
    },
    {
      id: 4,
      name: 'CostaTech Soporte & Seguridad',
      category: 'Técnico Verificado',
      city: 'Costa Atlántica, AR',
      phone: '+5492257553322',
      displayPhone: '+54 9 2257 55-3322',
      badge: 'Visita en el día',
      rating: '4.9 (64 trabajos)',
      specialty: 'Reparación PC/Notebooks, Alarmas, Cámaras Wi-Fi',
    },
  ];

  const blobToBase64 = (blob) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result || '';
        const base64 = result.toString().split(',')[1] || '';
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

  const callGeminiWithAudio = async (promptText) => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('Falta configurar VITE_GEMINI_API_KEY en Vercel.');
    }
    if (!audioBlobData) {
      throw new Error('Primero grabá un audio con el micrófono o subí un archivo de audio.');
    }

    const base64Audio = await blobToBase64(audioBlobData);
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  inline_data: {
                    mime_type: audioMimeType || 'audio/webm',
                    data: base64Audio,
                  },
                },
                { text: promptText },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error?.message || 'Error al consultar la API de Gemini.');
    }

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    return JSON.parse(rawText);
  };

  const startRecording = async () => {
    setAiError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const mime = mediaRecorder.mimeType || 'audio/webm';
        const audioBlob = new Blob(audioChunksRef.current, { type: mime });
        setAudioBlobData(audioBlob);
        setAudioMimeType(mime);
        setAudioUrl(URL.createObjectURL(audioBlob));
        setAudioFileName(`Grabacion_Voz_${new Date().toLocaleTimeString().replace(/:/g, '-')}.webm`);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      setAiError('No se detectó micrófono o faltan permisos. Usá "Subir grabación o nota de voz".');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      clearInterval(timerRef.current);
    }
  };

  const handleFileUpload = (e) => {
    setAiError('');
    const file = e.target.files?.[0];
    if (file) {
      setAudioFileName(file.name);
      setAudioBlobData(file);
      setAudioMimeType(file.type || 'audio/mp3');
      setAudioUrl(URL.createObjectURL(file));
    }
  };

  const processTechAudio = async () => {
    setIsProcessingAI(true);
    setAiError('');
    try {
      const ratesSummary = laborRates.map((r) => `${r.service}: $${r.price} USD`).join(', ');
      const prompt = `Escuchá este audio de un técnico en ${city}. Tarifario base del técnico: ${ratesSummary}.
Devolvé EXCLUSIVAMENTE un objeto JSON con esta estructura exacta:
{
  "title": "Título corto del presupuesto",
  "detectedSpeech": "Transcripción resumida de lo que pidió en el audio",
  "items": [
    { "desc": "Componente o mano de obra", "qty": 1, "unitPrice": 50, "source": "Proveedor o Tu Tarifario Base" }
  ]
}
Usa precios realistas en USD para ${city} y no inventes cosas que no coincidan con el audio (si pide una PC Gamer, armá componentes de PC Gamer compatibles y mano de obra de armado).`;

      const parsed = await callGeminiWithAudio(prompt);
      setGeneratedQuote({
        title: parsed.title || 'Presupuesto Técnico',
        detectedSpeech: parsed.detectedSpeech || 'Audio procesado',
        items: Array.isArray(parsed.items) ? parsed.items : [],
      });
    } catch (err) {
      setAiError(err.message || 'No se pudo procesar el audio.');
    } finally {
      setIsProcessingAI(false);
    }
  };

  const processClientAudio = async () => {
    setIsProcessingAI(true);
    setAiError('');
    try {
      const prompt = `Escuchá este audio de un usuario en ${city} (modalidad: ${clientModeType === 'diy' ? 'DIY / hacerlo él mismo' : 'pedir presupuesto técnico'}).
Devolvé EXCLUSIVAMENTE un objeto JSON con esta estructura exacta:
{
  "summary": "Resumen del proyecto",
  "detectedRequest": "Transcripción breve de lo que pidió en el audio",
  "shoppingList": [
    { "part": "Componente o equipo", "bestPrice": "$XX USD", "store": "Tienda recomendada en ${city}" }
  ],
  "diySteps": [
    "Paso 1 claro y práctico",
    "Paso 2 claro y práctico"
  ]
}`;

      const parsed = await callGeminiWithAudio(prompt);
      setClientProjectResult({
        summary: parsed.summary || 'Proyecto Tech',
        detectedRequest: parsed.detectedRequest || 'Audio procesado',
        shoppingList: Array.isArray(parsed.shoppingList) ? parsed.shoppingList : [],
        diySteps: Array.isArray(parsed.diySteps) ? parsed.diySteps : [],
      });
    } catch (err) {
      setAiError(err.message || 'No se pudo procesar el audio.');
    } finally {
      setIsProcessingAI(false);
    }
  };

  const applyPercentageIncrease = () => {
    const factor = 1 + Number(percentIncrease) / 100;
    setLaborRates((prev) =>
      prev.map((item) => ({ ...item, price: Math.round(item.price * factor) }))
    );
  };

  const addClient = (e) => {
    e.preventDefault();
    if (!newClientName || !newClientEmail) return;
    setClientsDB([...clientsDB, { id: Date.now(), name: newClientName, email: newClientEmail, notes: 'Nuevo cliente' }]);
    setSelectedClientEmail(newClientEmail);
    setNewClientName('');
    setNewClientEmail('');
  };

  const sendQuoteEmail = () => {
    setEmailSentToast(true);
    setTimeout(() => setEmailSentToast(false), 3500);
  };

  const quoteTotal = generatedQuote
    ? generatedQuote.items.reduce((acc, item) => acc + Number(item.qty || 1) * Number(item.unitPrice || 0), 0)
    : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-16">
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 font-black text-xl shadow-lg shadow-emerald-500/20">
              N
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-white leading-none">
                Nexo<span className="text-emerald-400">Tech</span>
              </h1>
              <p className="text-xs text-slate-400">Presupuestos IA • Hardware • Gaming • Guía Local</p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
            <MapPin className="w-4 h-4 text-emerald-400" />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="bg-transparent text-sm text-white font-medium focus:outline-none"
            >
              <option value="Buenos Aires, AR" className="bg-slate-900">Buenos Aires, AR</option>
              <option value="Neuquén, AR" className="bg-slate-900">Neuquén, AR</option>
              <option value="Costa Atlántica, AR" className="bg-slate-900">Costa Atlántica, AR</option>
              <option value="New York, US" className="bg-slate-900">New York, US</option>
