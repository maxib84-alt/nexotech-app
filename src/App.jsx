import React, { useState, useRef, useEffect } from 'react';
import {
  Mic, Upload, Square, Play, Wrench, User, Gamepad2, MapPin,
  Phone, Mail, Send, Plus, CheckCircle2, Bell, Search,
  DollarSign, ShieldCheck, Cpu, Camera, Sparkles, RefreshCw, Trash2, Copy, History, Navigation, FileDown, Keyboard
} from 'lucide-react';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const STORAGE_RATES_KEY = 'nexotech_labor_rates_v1';
const STORAGE_QUOTE_KEY = 'nexotech_last_quote_v1';
const STORAGE_HISTORY_KEY = 'nexotech_quotes_history_v1';

const DEFAULT_LABOR_RATES = [
  { id: 1, service: 'Hora Técnica / Diagnóstico', price: 25 },
  { id: 2, service: 'Instalación Cámara IP / CCTV (por boca)', price: 45 },
  { id: 3, service: 'Armado y Configuración PC Gamer / Workstation', price: 60 },
  { id: 4, service: 'Cableado Estructurado Cat 6 (por puesto)', price: 35 },
];

export default function NexoTechApp() {
  const [activeTab, setActiveTab] = useState('tecnico');
  const [city, setCity] = useState('Costa Atlántica, AR');
  const [gpsStatus, setGpsStatus] = useState('');
  const [isLocatingGps, setIsLocatingGps] = useState(false);

  const [laborRates, setLaborRates] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_RATES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignora errores de storage
    }
    return DEFAULT_LABOR_RATES;
  });
  const [percentIncrease, setPercentIncrease] = useState(10);

  // Cotización de referencia en ARS (13/12/2026): Oficial venta $1.655 / Blue venta $1.680
  const [fxMode, setFxMode] = useState('oficial');
  const [usdToArsRate, setUsdToArsRate] = useState(1655);

  const [productsDB] = useState([
    { id: 1, name: 'Cámara IP PoE 4MP Exterior', myCost: 68, bestMarketPrice: 61, bestStore: 'DistriTech Mayorista' },
    { id: 2, name: 'Cable UTP Cat 6 Exterior (Bobina 100m)', myCost: 55, bestMarketPrice: 49, bestStore: 'RedesSur' },
    { id: 3, name: 'SSD NVMe 1TB PCIe 4.0', myCost: 75, bestMarketPrice: 69, bestStore: 'HardStore Online' },
    { id: 4, name: 'Switch Gigabit 8 Puertos PoE', myCost: 82, bestMarketPrice: 76, bestStore: 'NetGlobal' },
  ]);

  const [clientsDB, setClientsDB] = useState([]);
  const [selectedClientEmail, setSelectedClientEmail] = useState('');
  const [newClientName, setNewClientName] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [isLoadingClients, setIsLoadingClients] = useState(false);
  const [clientSyncError, setClientSyncError] = useState('');

  // --- ESTADO: AUDIO Y TEXTO (PANEL TÉCNICO) ---
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [audioFileName, setAudioFileName] = useState('');
  const [audioUrl, setAudioUrl] = useState(null);
  const [audioBlobData, setAudioBlobData] = useState(null);
  const [audioMimeType, setAudioMimeType] = useState('audio/webm');
  const [techTextPrompt, setTechTextPrompt] = useState('');
  const [isProcessingAI, setIsProcessingAI] = useState(false);
  const [aiError, setAiError] = useState('');

  const [generatedQuote, setGeneratedQuote] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_QUOTE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.items)) return parsed;
      }
    } catch {
      // ignora errores de storage
    }
    return null;
  });

  const [quotesHistory, setQuotesHistory] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_HISTORY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignora errores de storage
    }
    return [];
  });

  const [emailSentToast, setEmailSentToast] = useState('');

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);

  // --- ESTADO: CLIENTE / DIY (AUDIO + TEXTO) ---
  const [clientModeType, setClientModeType] = useState('diy');
  const [clientTextPrompt, setClientTextPrompt] = useState('');
  const [clientProjectResult, setClientProjectResult] = useState(null);
  const [clientCopyToast, setClientCopyToast] = useState('');

  // --- ESTADO: RADAR GAMING ---
  const [gamingFilter, setGamingFilter] = useState('todos');
  const [gamingSearch, setGamingSearch] = useState('');
  const [alertSubscribed, setAlertSubscribed] = useState([1]);

  // --- ESTADO: GUÍA LOCAL ---
  const [showAllCities, setShowAllCities] = useState(false);
  const [directorySearch, setDirectorySearch] = useState('');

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

  const localDirectory = [
    {
      id: 1,
      name: 'Ing. Lucas Fernández - Redes & CCTV',
      category: 'Técnico Verificado',
      city: 'Buenos Aires, AR',
      zoneDetail: 'CABA y GBA',
      phone: '+5491155551234',
      displayPhone: '+54 9 11 5555-1234',
      badge: 'Guardia 24hs',
      rating: '4.9 (48 trabajos)',
      specialty: 'Cámaras IP, Cableado Estructurado, Servidores',
    },
    {
      id: 2,
      name: 'CABA Hardware & Microcentro IT',
      category: 'Técnico & Tienda',
      city: 'Buenos Aires, AR',
      zoneDetail: 'Palermo / Belgrano / Centro',
      phone: '+5491144449876',
      displayPhone: '+54 9 11 4444-9876',
      badge: 'Armado en el día',
      rating: '4.8 (91 trabajos)',
      specialty: 'Armado PC Gamer, Reparación Notebooks, Redes Wi-Fi',
    },
    {
      id: 3,
      name: 'Patagonia Hardware & Gaming',
      category: 'Negocio / Stock Físico',
      city: 'Neuquén, AR',
      zoneDetail: 'Neuquén Capital y Plottier',
      phone: '+5492994448899',
      displayPhone: '+54 9 299 444-8899',
      badge: 'Stock Juegos Físicos y GPUs',
      rating: '4.8 (112 reseñas)',
      specialty: 'Armado PC Gamer, Consolas, Repuestos en el acto',
    },
    {
      id: 4,
      name: 'Alto Valle Redes & Seguridad',
      category: 'Técnico Verificado',
      city: 'Neuquén, AR',
      zoneDetail: 'Neuquén / Cipolletti',
      phone: '+5492995552211',
      displayPhone: '+54 9 299 555-2211',
      badge: 'Instalación CCTV',
      rating: '4.9 (37 trabajos)',
      specialty: 'Cámaras IP, Alarmas, Enlaces Punto a Punto',
    },
    {
      id: 5,
      name: 'Manhattan Fast IT & Custom Rigs',
      category: 'Técnico & Tienda',
      city: 'New York, US',
      zoneDetail: 'Manhattan & Brooklyn',
      phone: '+12125550199',
      displayPhone: '+1 (212) 555-0199',
      badge: 'Same-Day Service',
      rating: '5.0 (89 reviews)',
      specialty: 'Custom PCs, Ubiquiti Networks, Security Cameras',
    },
    {
      id: 6,
      name: 'CostaTech Soporte & Seguridad',
      category: 'Técnico Verificado',
      city: 'Costa Atlántica, AR',
      zoneDetail: 'Mar de Ajó / San Bernardo / Santa Teresita',
      phone: '+5492257553322',
      displayPhone: '+54 9 2257 55-3322',
      badge: 'Visita en el día',
      rating: '4.9 (64 trabajos)',
      specialty: 'Reparación PC/Notebooks, Alarmas, Cámaras Wi-Fi',
    },
    {
      id: 7,
      name: 'Partido de la Costa Redes & CCTV',
      category: 'Técnico Verificado',
      city: 'Costa Atlántica, AR',
      zoneDetail: 'San Clemente / Las Toninas / Mar del Tuyú',
      phone: '+5492246447788',
      displayPhone: '+54 9 2246 44-7788',
      badge: 'Presupuesto sin cargo',
      rating: '4.8 (41 trabajos)',
      specialty: 'Cámaras de Seguridad, Cableado Estructurado, PCs',
    },
  ];

  // --- DETECCIÓN DE UBICACIÓN POR GPS DEL CELULAR ---
  const detectUserLocationByGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Este navegador no soporta GPS.');
      return;
    }
    setIsLocatingGps(true);
    setGpsStatus('Detectando ubicación por GPS...');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;

        let matchedCity = '';
        if (latitude >= -37.5 && latitude <= -36.2 && longitude >= -57.2 && longitude <= -56.5) {
          matchedCity = 'Costa Atlántica, AR';
        } else if (latitude >= -35.2 && latitude <= -34.2 && longitude >= -59.2 && longitude <= -58.0) {
          matchedCity = 'Buenos Aires, AR';
        } else if (latitude >= -39.5 && latitude <= -38.5 && longitude >= -68.6 && longitude <= -67.8) {
          matchedCity = 'Neuquén, AR';
        } else if (latitude >= 40.4 && latitude <= 41.0 && longitude >= -74.3 && longitude <= -73.6) {
          matchedCity = 'New York, US';
        }

        if (matchedCity) {
          setCity(matchedCity);
          setGpsStatus(`GPS activo: ${matchedCity}`);
          setIsLocatingGps(false);
          return;
        }

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );
          if (res.ok) {
            const data = await res.json();
            const addr = data.address || {};
            const town = addr.city || addr.town || addr.village || addr.state || 'Mi Ubicación GPS';
            const countryCode = (addr.country_code || '').toUpperCase();
            const label = countryCode ? `${town}, ${countryCode}` : town;
            setCity(label);
            setGpsStatus(`GPS activo: ${label}`);
          } else {
            setGpsStatus(`GPS detectado (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`);
          }
        } catch {
          setGpsStatus(`GPS detectado (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`);
        } finally {
          setIsLocatingGps(false);
        }
      },
      (err) => {
        setIsLocatingGps(false);
        if (err.code === 1) {
          setGpsStatus('Permiso de ubicación denegado. Activá el GPS o elegí la zona.');
        } else {
          setGpsStatus('No se pudo obtener señal GPS. Elegí la zona manualmente.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_RATES_KEY, JSON.stringify(laborRates));
    } catch {
      // ignora errores de storage
    }
  }, [laborRates]);

  useEffect(() => {
    try {
      if (generatedQuote) {
        localStorage.setItem(STORAGE_QUOTE_KEY, JSON.stringify(generatedQuote));
      }
    } catch {
      // ignora errores de storage
    }
  }, [generatedQuote]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(quotesHistory));
    } catch {
      // ignora errores de storage
    }
  }, [quotesHistory]);

  const handleFxModeChange = (mode) => {
    setFxMode(mode);
    if (mode === 'oficial') setUsdToArsRate(1655);
    if (mode === 'blue') setUsdToArsRate(1680);
  };

  const getSupabaseHeaders = () => {
    const headers = {
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
    };
    if (SUPABASE_ANON_KEY && SUPABASE_ANON_KEY.startsWith('eyJ')) {
      headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
    }
    return headers;
  };

  const loadClientsFromSupabase = async () => {
    setClientSyncError('');
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      setClientSyncError('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en Vercel.');
      return;
    }
    setIsLoadingClients(true);
    try {
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      const res = await fetch(`${cleanUrl}/rest/v1/clients?select=*&order=id.desc`, {
        headers: getSupabaseHeaders(),
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.message || `Error ${res.status} al leer clientes de Supabase.`);
      }
      const rows = await res.json();
      setClientsDB(rows);
      if (rows.length > 0 && !selectedClientEmail) {
        setSelectedClientEmail(rows[0].email);
      }
    } catch (err) {
      setClientSyncError(err.message);
    } finally {
      setIsLoadingClients(false);
    }
  };

  useEffect(() => {
    loadClientsFromSupabase();
  }, []);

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

  // --- LLAMADA A GEMINI SOPORTANDO AUDIO, TEXTO O AMBOS ---
  const callGeminiWithInput = async (promptText, textNote = '') => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('Falta configurar VITE_GEMINI_API_KEY en Vercel.');
    }
    const cleanText = String(textNote || '').trim();
    if (!audioBlobData && !cleanText) {
      throw new Error('Escribí lo que necesitás en el cuadro de texto, grabá un audio o subí un archivo.');
    }

    const parts = [];
    if (audioBlobData) {
      const base64Audio = await blobToBase64(audioBlobData);
      parts.push({
        inline_data: {
          mime_type: audioMimeType || 'audio/webm',
          data: base64Audio,
        },
      });
    }

    const combinedPrompt = cleanText
      ? `${promptText}\n\nPedido escrito por el usuario (sin micrófono o complemento): "${cleanText}"`
      : promptText;

    parts.push({ text: combinedPrompt });

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2,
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
    } catch {
      setAiError('No se detectó micrófono en este equipo. Usá el cuadro de texto para escribir tu pedido o subí un audio.');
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

  const optimizeItemsWithCheapestCatalog = (rawItems) => {
    if (!Array.isArray(rawItems)) return [];
    return rawItems
      .filter((item) => item && String(item.desc || '').trim() !== '')
      .map((item) => {
        const qty = Math.max(1, Number(item.qty) || 1);
        let unitPrice = Math.max(0, Number(item.unitPrice) || 0);
        let source = String(item.source || 'Mercado Económico').trim();

        const descLower = String(item.desc).toLowerCase();
        const matchedProduct = productsDB.find((p) => {
          const keywords = p.name.toLowerCase().split(' ').filter((w) => w.length > 3);
          return keywords.some((kw) => descLower.includes(kw));
        });

        if (matchedProduct) {
          const cheapest = Math.min(
            Number(matchedProduct.bestMarketPrice),
            Number(matchedProduct.myCost),
            unitPrice > 0 ? unitPrice : Number(matchedProduct.bestMarketPrice)
          );
          unitPrice = cheapest;
          source = `Más económico: ${matchedProduct.bestStore}`;
        }

        return {
          desc: String(item.desc).trim(),
          qty,
          unitPrice,
          source,
        };
      });
  };

  const calcQuoteUsd = (quoteObj) => {
    if (!quoteObj || !Array.isArray(quoteObj.items)) return 0;
    return quoteObj.items.reduce(
      (acc, item) => acc + Number(item.qty || 1) * Number(item.unitPrice || 0),
      0
    );
  };

  const processTechInput = async () => {
    setIsProcessingAI(true);
    setAiError('');
    try {
      const ratesSummary = laborRates.map((r) => `${r.service}: $${r.price} USD`).join(', ');
      const catalogSummary = productsDB
        .map((p) => `${p.name}: mejor precio $${p.bestMarketPrice} USD en ${p.bestStore}`)
        .join('; ');

      const prompt = `Sos un técnico especialista integral en IT, hardware, redes, CCTV, seguridad electrónica, telefonía y soporte técnico en ${city}.
Tarifario de mano de obra del técnico: ${ratesSummary}.
Precios de referencia parciales del catálogo (NO te limites solo a estos 4 ítems; presupuestá TODOS los equipos, materiales y accesorios reales del mercado para cualquier rubro pedido): ${catalogSummary}.

Reglas obligatorias para generar un presupuesto COMPLETO, LLAVE EN MANO y MÁS ECONÓMICO para CUALQUIER pedido:
1. Desglosá absolutamente TODOS los equipos, materiales, insumos de instalación y mano de obra necesarios para que el trabajo quede 100% operativo, sin omitir nada:
   - Si pide CÁMARAS / CCTV / SEGURIDAD: incluí las cámaras (cantidad exacta), NVR o DVR compatible, disco rígido de videovigilancia, switch PoE o fuentes individuales, cajas estancas, balunes/fichas RJ45/BNC, cable UTP/coaxil según metros estimados, cablecanal/fijaciones y mano de obra de instalación y configuración en celular.
   - Si pide REDES / WI-FI / CABLEADO ESTRUCTURADO: incluí router/access points, switch, patch panel, cable UTP, fichas/jacks RJ45, cablecanal/bandejas y mano de obra por puesto/configuración.
   - Si pide ARMAR UNA PC (Gamer, oficina, diseño, servidor): incluí Procesador, Motherboard compatible, Memoria RAM, SSD, Placa de Video (si aplica), Fuente certificada, Gabinete y mano de obra de armado y configuración.
   - Si pide REPARACIÓN / MANTENIMIENTO / ACTUALIZACIÓN (PC, notebook, impresora, consola): incluí todos los repuestos/insumos (batería, pantalla, teclado, pasta térmica, módulo RAM, SSD, etc.) más la mano de obra técnica.
   - Para CUALQUIER OTRO SERVICIO O PROYECTO pedido: aplicá el mismo criterio de desglose completo de equipos + insumos + mano de obra.
2. En cada ítem elegí siempre la alternativa compatible MÁS ECONÓMICA y confiable del mercado, con precios realistas en USD.

Devolvé EXCLUSIVAMENTE un objeto JSON válido con esta estructura exacta:
{
  "title": "Título descriptivo del presupuesto",
  "detectedSpeech": "Resumen o transcripción fiel de lo pedido",
  "items": [
    { "desc": "Nombre específico del equipo, material o mano de obra", "qty": 1, "unitPrice": 60, "source": "Proveedor Económico / Tarifario Base" }
  ]
}`;

      const parsed = await callGeminiWithInput(prompt, techTextPrompt);
      const cleanItems = optimizeItemsWithCheapestCatalog(parsed.items);
      const finalItems = cleanItems.length > 0 ? cleanItems : generatedQuote?.items || [];

      const nextQuote = {
        id: Date.now(),
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        city,
        title: parsed.title || 'Presupuesto Técnico Económico',
        detectedSpeech: parsed.detectedSpeech || techTextPrompt.trim() || 'Pedido procesado',
        items: finalItems,
      };

      setGeneratedQuote((prev) => {
        if (prev && Array.isArray(prev.items) && prev.items.length > 0) {
          setQuotesHistory((hist) => {
            const withoutDup = hist.filter((h) => h.id !== prev.id);
            return [prev, ...withoutDup].slice(0, 10);
          });
        }
        return nextQuote;
      });
    } catch (err) {
      setAiError(err.message || 'No se pudo procesar el pedido.');
    } finally {
      setIsProcessingAI(false);
    }
  };

  const selectQuoteFromHistory = (quoteObj) => {
    setGeneratedQuote((prev) => {
      if (prev && prev.id !== quoteObj.id && Array.isArray(prev.items) && prev.items.length > 0) {
        setQuotesHistory((hist) => {
          const withoutDup = hist.filter((h) => h.id !== prev.id && h.id !== quoteObj.id);
          return [prev, ...withoutDup].slice(0, 10);
        });
      }
      return quoteObj;
    });
  };

  const deleteQuoteFromHistory = (quoteId) => {
    setQuotesHistory((prev) => prev.filter((q) => q.id !== quoteId));
  };

  const clearHistoryQuotes = () => {
    setQuotesHistory([]);
    try {
      localStorage.removeItem(STORAGE_HISTORY_KEY);
    } catch {
      // ignora errores de storage
    }
  };

  const updateQuoteItemField = (indexToUpdate, field, value) => {
    setGeneratedQuote((prev) => {
      if (!prev) return prev;
      const updatedItems = prev.items.map((item, idx) => {
        if (idx !== indexToUpdate) return item;
        if (field === 'qty') return { ...item, qty: Math.max(1, Number(value) || 1) };
        if (field === 'unitPrice') return { ...item, unitPrice: Math.max(0, Number(value) || 0) };
        return { ...item, [field]: value };
      });
      return { ...prev, items: updatedItems };
    });
  };

  const addManualQuoteItem = () => {
    setGeneratedQuote((prev) => {
      const base = prev || {
        id: Date.now(),
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        city,
        title: 'Presupuesto Personalizado',
        detectedSpeech: 'Carga manual',
        items: [],
      };
      return {
        ...base,
        items: [
          ...base.items,
          { desc: 'Nuevo componente o servicio', qty: 1, unitPrice: 0, source: 'Agregado manual' },
        ],
      };
    });
  };

  const removeQuoteItem = (indexToRemove) => {
    setGeneratedQuote((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        items: prev.items.filter((_, idx) => idx !== indexToRemove),
      };
    });
  };

  const applyIncreaseToCurrentQuote = () => {
    const factor = 1 + Number(percentIncrease) / 100;
    setLaborRates((prev) =>
      prev.map((item) => ({ ...item, price: Math.round(item.price * factor) }))
    );
    setGeneratedQuote((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        items: prev.items.map((item) => ({
          ...item,
          unitPrice: Math.round(Number(item.unitPrice || 0) * factor),
        })),
      };
    });
  };

  const clearSavedQuote = () => {
    setGeneratedQuote(null);
    try {
      localStorage.removeItem(STORAGE_QUOTE_KEY);
    } catch {
      // ignora errores de storage
    }
  };

  // --- PROCESAMIENTO EN SOLAPA 2 (CLIENTE & DIY: AUDIO + TEXTO) ---
  const processClientInput = async () => {
    setIsProcessingAI(true);
    setAiError('');
    try {
      const prompt = `Sos un asesor técnico experto en ${city} ayudando a un usuario final (modalidad: ${
        clientModeType === 'diy'
          ? 'DIY / quiere comprarlo e instalarlo él mismo paso a paso'
          : 'quiere pedir presupuesto a técnicos de su zona'
      }).
Analizá lo pedido por el usuario y para CUALQUIER proyecto pedido (cámaras CCTV/IP, redes Wi-Fi, alarmas, armado o reparación de PC/notebooks, impresoras, domótica, etc.):
1. Desglosá TODOS los equipos, cables, fuentes, fichas, discos/memorias y accesorios necesarios para que funcione completo, priorizando siempre las opciones más económicas disponibles en ${city}.
2. Indicá precios numéricos realistas en USD (unitPriceUsd) para cada ítem.
3. Armá una guía práctica paso a paso clara para instalarlo o verificar el trabajo.

Devolvé EXCLUSIVAMENTE un objeto JSON válido con esta estructura exacta:
{
  "summary": "Título o resumen claro del proyecto",
  "detectedRequest": "Resumen fiel de lo pedido",
  "shoppingList": [
    { "part": "Componente, material o equipo", "qty": 1, "unitPriceUsd": 45, "store": "Tienda o rubro recomendado en ${city}" }
  ],
  "diySteps": [
    "Paso 1 claro y práctico",
    "Paso 2 claro y práctico",
    "Paso 3 claro y práctico"
  ]
}`;

      const parsed = await callGeminiWithInput(prompt, clientTextPrompt);
      const normalizedList = Array.isArray(parsed.shoppingList)
        ? parsed.shoppingList.map((item) => {
            const qty = Math.max(1, Number(item.qty) || 1);
            const fallbackParsed = Number(String(item.bestPrice || '').replace(/[^0-9.]/g, '')) || 0;
            const unitPriceUsd = Number(item.unitPriceUsd) > 0 ? Number(item.unitPriceUsd) : fallbackParsed;
            return {
              part: String(item.part || 'Componente').trim(),
              qty,
              unitPriceUsd,
              store: String(item.store || `Comercio local en ${city}`).trim(),
            };
          })
        : [];

      setClientProjectResult({
        summary: parsed.summary || 'Proyecto Tecnológico',
        detectedRequest: parsed.detectedRequest || clientTextPrompt.trim() || 'Pedido procesado',
        shoppingList: normalizedList,
        diySteps:
          Array.isArray(parsed.diySteps) && parsed.diySteps.length > 0
            ? parsed.diySteps
            : ['Verificá compatibilidad de los equipos antes de conectar.', 'Realizá el tendido y fijación.', 'Probá encendido y configuración final.'],
      });
    } catch (err) {
      setAiError(err.message || 'No se pudo procesar el pedido.');
    } finally {
      setIsProcessingAI(false);
    }
  };

  const addClient = async (e) => {
    e.preventDefault();
    setClientSyncError('');
    const cleanName = newClientName.trim();
    const cleanEmail = newClientEmail.trim();
    if (!cleanName || !cleanEmail) return;
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      setClientSyncError('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en Vercel.');
      return;
    }

    const newRecord = {
      id: Date.now(),
      name: cleanName,
      email: cleanEmail,
      notes: 'Cliente sincronizado',
    };

    try {
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      const res = await fetch(`${cleanUrl}/rest/v1/clients`, {
        method: 'POST',
        headers: { ...getSupabaseHeaders(), Prefer: 'return=representation' },
        body: JSON.stringify(newRecord),
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.message || `Error ${res.status} al guardar el cliente en Supabase.`);
      }
      setClientsDB((prev) => [newRecord, ...prev]);
      setSelectedClientEmail(cleanEmail);
      setNewClientName('');
      setNewClientEmail('');
    } catch (err) {
      setClientSyncError(err.message);
    }
  };

  const deleteClient = async (idToDelete, emailToDelete) => {
    setClientSyncError('');
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return;
    try {
      const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
      const res = await fetch(`${cleanUrl}/rest/v1/clients?id=eq.${idToDelete}`, {
        method: 'DELETE',
        headers: getSupabaseHeaders(),
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.message || `Error ${res.status} al borrar en Supabase.`);
      }
      const filtered = clientsDB.filter((c) => c.id !== idToDelete);
      setClientsDB(filtered);
      if (selectedClientEmail === emailToDelete) {
        setSelectedClientEmail(filtered[0]?.email || '');
      }
    } catch (err) {
      setClientSyncError(err.message);
    }
  };

  const quoteTotalUsd = calcQuoteUsd(generatedQuote);

  const activeRate = Math.max(1, Number(usdToArsRate) || 1655);
  const quoteTotalArs = Math.round(quoteTotalUsd * activeRate);

  const formatArs = (amount) =>
    new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 0,
    }).format(amount);

  const escapeHtml = (str) =>
    String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  // --- GENERAR PDF LISTO PARA IMPRIMIR / LLEVAR A LA CASA TÉCNICA ---
  const downloadPrintablePdf = () => {
    if (!generatedQuote) return;
    const fxLabel =
      fxMode === 'blue' ? 'Dólar Blue' : fxMode === 'oficial' ? 'Dólar Oficial' : 'Cotización Manual';

    const rowsHtml = generatedQuote.items
      .map((item, idx) => {
        const qty = Number(item.qty || 1);
        const unit = Number(item.unitPrice || 0);
        const subUsd = qty * unit;
        const subArs = Math.round(subUsd * activeRate);
        return `
          <tr>
            <td>${idx + 1}</td>
            <td><strong>${escapeHtml(item.desc)}</strong><br><small style="color:#555">${escapeHtml(item.source)}</small></td>
            <td style="text-align:center">${qty}</td>
            <td style="text-align:right">$${unit} USD</td>
            <td style="text-align:right">$${subUsd} USD</td>
            <td style="text-align:right"><strong>${escapeHtml(formatArs(subArs))}</strong></td>
          </tr>
        `;
      })
      .join('');

    const htmlDoc = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Presupuesto NexoTech - ${escapeHtml(generatedQuote.title)}</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; color: #111827; margin: 28px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #111827; padding-bottom: 12px; margin-bottom: 18px; }
    .brand { font-size: 22px; font-weight: 800; }
    .meta { font-size: 12px; color: #4b5563; text-align: right; }
    h1 { font-size: 18px; margin: 0 0 6px 0; }
    .note { background: #f3f4f6; padding: 10px 12px; border-radius: 6px; font-size: 12px; color: #374151; margin-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border: 1px solid #d1d5db; padding: 8px; vertical-align: top; }
    th { background: #f9fafb; text-align: left; font-weight: 700; }
    .totals { margin-top: 18px; margin-left: auto; width: 320px; border: 1px solid #d1d5db; border-radius: 6px; padding: 12px; background: #f9fafb; font-size: 13px; }
    .totals-row { display: flex; justify-content: space-between; margin-bottom: 6px; }
    .totals-final { display: flex; justify-content: space-between; border-top: 1px solid #9ca3af; padding-top: 8px; font-size: 16px; font-weight: 800; }
    .footer { margin-top: 24px; font-size: 11px; color: #6b7280; border-top: 1px dashed #d1d5db; padding-top: 10px; }
    @media print {
      body { margin: 14px; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">NexoTech — Presupuesto Técnico</div>
      <div style="font-size:12px;color:#4b5563">Lista de hardware, insumos y mano de obra para compra o presupuesto</div>
    </div>
    <div class="meta">
      <div><strong>Zona:</strong> ${escapeHtml(city)}</div>
      <div><strong>Fecha:</strong> ${escapeHtml(new Date().toLocaleDateString('es-AR'))}</div>
      <div><strong>Tipo de cambio:</strong> ${escapeHtml(fxLabel)} ($${activeRate}/USD)</div>
    </div>
  </div>

  <h1>${escapeHtml(generatedQuote.title)}</h1>
  <div class="note"><strong>Detalle del pedido:</strong> ${escapeHtml(generatedQuote.detectedSpeech)}</div>

  <table>
    <thead>
      <tr>
        <th style="width:32px">#</th>
        <th>Componente / Material / Servicio</th>
        <th style="width:55px;text-align:center">Cant.</th>
        <th style="width:85px;text-align:right">Unit. USD</th>
        <th style="width:90px;text-align:right">Subtotal USD</th>
        <th style="width:110px;text-align:right">Subtotal ARS</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>

  <div class="totals">
    <div class="totals-row">
      <span>Total estimado en USD:</span>
      <strong>$${quoteTotalUsd} USD</strong>
    </div>
    <div class="totals-row">
      <span>Cotización aplicada:</span>
      <span>$${activeRate} ARS / USD</span>
    </div>
    <div class="totals-final">
      <span>TOTAL EN PESOS:</span>
      <span>${escapeHtml(formatArs(quoteTotalArs))}</span>
    </div>
  </div>

  <div class="footer">
    Documento generado desde NexoTech listo para imprimir o guardar como PDF ("Guardar como PDF" en el diálogo de impresión).
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 250);
    };
  </script>
</body>
</html>`;

    const printWin = window.open('', '_blank', 'width=880,height=720');
    if (!printWin) {
      setAiError('El navegador bloqueó la ventana emergente para el PDF. Permití popups en este sitio e intentá de nuevo.');
      return;
    }
    printWin.document.open();
    printWin.document.write(htmlDoc);
    printWin.document.close();
  };

  const buildQuoteText = () => {
    if (!generatedQuote) return '';
    const clientObj = clientsDB.find((c) => c.email === selectedClientEmail);
    const clientGreeting = clientObj ? `Hola ${clientObj.name},` : 'Hola,';
    const fxLabel = fxMode === 'blue' ? 'Dólar Blue' : fxMode === 'oficial' ? 'Dólar Oficial' : 'Cotización Manual';
    const lines = generatedQuote.items.map((item, i) => {
      const qty = Number(item.qty || 1);
      const subtotalUsd = qty * Number(item.unitPrice || 0);
      const subtotalArs = Math.round(subtotalUsd * activeRate);
      return `${i + 1}. ${item.desc} (Cant: ${qty}) - $${subtotalUsd} USD (${formatArs(subtotalArs)})`;
    });

    return `${clientGreeting}

Te comparto el presupuesto económico solicitado (${generatedQuote.title} - ${city}):

${lines.join('\n')}

TOTAL ESTIMADO: $${quoteTotalUsd} USD
TOTAL EN PESOS (${fxLabel} a $${activeRate}): ${formatArs(quoteTotalArs)}

Presupuesto generado con NexoTech.`;
  };

  const sendQuoteEmail = () => {
    if (!selectedClientEmail || !generatedQuote) return;
    const subject = encodeURIComponent(`Presupuesto NexoTech: ${generatedQuote.title}`);
    const body = encodeURIComponent(buildQuoteText());
    window.location.href = `mailto:${selectedClientEmail}?subject=${subject}&body=${body}`;
    setEmailSentToast(`Se abrió tu aplicación de correo para enviar a ${selectedClientEmail}.`);
    setTimeout(() => setEmailSentToast(''), 5000);
  };

  const copyQuoteToClipboard = async () => {
    const text = buildQuoteText();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setEmailSentToast('Presupuesto con total en USD y pesos copiado al portapapeles.');
      setTimeout(() => setEmailSentToast(''), 4000);
    } catch {
      setAiError('No se pudo copiar automáticamente. Seleccioná el texto manualmente.');
    }
  };

  // --- TÉCNICOS FILTRADOS POR UBICACIÓN ACTIVA ---
  const matchingLocalTechnicians = localDirectory.filter((tech) => {
    const normalizedCity = city.toLowerCase();
    const techCity = tech.city.toLowerCase();
    const techZone = (tech.zoneDetail || '').toLowerCase();
    if (
      normalizedCity.includes('costa') ||
      normalizedCity.includes('ajó') ||
      normalizedCity.includes('bernardo') ||
      normalizedCity.includes('teresita') ||
      normalizedCity.includes('tuyú') ||
      normalizedCity.includes('clemente')
    ) {
      return techCity.includes('costa');
    }
    return (
      techCity === normalizedCity ||
      techCity.includes(normalizedCity.split(',')[0].trim()) ||
      techZone.includes(normalizedCity.split(',')[0].trim())
    );
  });

  const techniciansForActiveZone =
    matchingLocalTechnicians.length > 0 ? matchingLocalTechnicians : localDirectory;

  const clientTotalUsd = clientProjectResult
    ? clientProjectResult.shoppingList.reduce(
        (acc, item) => acc + Number(item.qty || 1) * Number(item.unitPriceUsd || 0),
        0
      )
    : 0;
  const clientTotalArs = Math.round(clientTotalUsd * activeRate);

  const buildClientRequestSummary = () => {
    if (!clientProjectResult) return '';
    const lines = clientProjectResult.shoppingList.map(
      (item, idx) =>
        `${idx + 1}. ${item.part} (Cant: ${item.qty}) - $${item.qty * item.unitPriceUsd} USD`
    );
    return `Hola, te contacto desde NexoTech (${city}). Necesito presupuesto/instalación para: ${clientProjectResult.summary}.

Detalle pedido: "${clientProjectResult.detectedRequest}"

Equipos/materiales estimados:
${lines.join('\n')}

Referencia aproximada materiales: $${clientTotalUsd} USD (${formatArs(clientTotalArs)}).`;
  };

  const copyClientRequest = async () => {
    const text = buildClientRequestSummary();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setClientCopyToast('Resumen del pedido copiado para enviar por WhatsApp o email.');
      setTimeout(() => setClientCopyToast(''), 4000);
    } catch {
      setAiError('No se pudo copiar automáticamente.');
    }
  };

  const allComparableQuotes = [
    ...(generatedQuote ? [{ ...generatedQuote, isCurrent: true }] : []),
    ...quotesHistory.map((q) => ({ ...q, isCurrent: false })),
  ];

  const lowestUsdAmount =
    allComparableQuotes.length > 0
      ? Math.min(...allComparableQuotes.map((q) => calcQuoteUsd(q)))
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

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
              <MapPin className="w-4 h-4 text-emerald-400" />
              <select
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setGpsStatus('');
                }}
                className="bg-transparent text-sm text-white font-medium focus:outline-none"
              >
                {!['Costa Atlántica, AR', 'Buenos Aires, AR', 'Neuquén, AR', 'New York, US'].includes(city) && (
                  <option value={city} className="bg-slate-900">{city}</option>
                )}
                <option value="Costa Atlántica, AR" className="bg-slate-900">Costa Atlántica, AR</option>
                <option value="Buenos Aires, AR" className="bg-slate-900">Buenos Aires, AR</option>
                <option value="Neuquén, AR" className="bg-slate-900">Neuquén, AR</option>
                <option value="New York, US" className="bg-slate-900">New York, US</option>
              </select>
            </div>

            <button
              type="button"
              onClick={detectUserLocationByGps}
              disabled={isLocatingGps}
              className="flex items-center gap-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 px-3 py-1.5 rounded-lg text-xs font-bold transition"
            >
              <Navigation className="w-3.5 h-3.5" />
              {isLocatingGps ? 'Ubicando...' : 'Usar GPS del celular'}
            </button>
          </div>
        </div>

        {gpsStatus && (
          <div className="max-w-6xl mx-auto px-4 pb-1.5">
            <p className="text-xs text-emerald-400">{gpsStatus}</p>
          </div>
        )}

        <nav className="max-w-6xl mx-auto px-4 flex gap-1 overflow-x-auto pb-2 pt-1">
          <button
            onClick={() => setActiveTab('tecnico')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition ${
              activeTab === 'tecnico'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Wrench className="w-4 h-4" /> Panel Técnico Pro
          </button>

          <button
            onClick={() => setActiveTab('cliente')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition ${
              activeTab === 'cliente'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <User className="w-4 h-4" /> Cliente & DIY
          </button>

          <button
            onClick={() => setActiveTab('gaming')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition ${
              activeTab === 'gaming'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Gamepad2 className="w-4 h-4" /> Radar Gaming & Alertas
          </button>

          <button
            onClick={() => setActiveTab('guia')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition ${
              activeTab === 'guia'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Phone className="w-4 h-4" /> Guía Local ({matchingLocalTechnicians.length > 0 ? matchingLocalTechnicians.length : localDirectory.length})
          </button>
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6">
        {aiError && (
          <div className="mb-4 bg-rose-950/70 border border-rose-500 text-rose-200 px-4 py-3 rounded-xl text-sm">
            {aiError}
          </div>
        )}

        {/* ==================== SOLAPA 1: PANEL TÉCNICO PRO ==================== */}
        {activeTab === 'tecnico' && (
          <div className="space-y-6">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <span className="text-xs uppercase tracking-wider font-bold text-emerald-400">
                    Generador IA Económico • Ubicación activa: {city}
                  </span>
                  <h2 className="text-xl font-bold text-white">
                    Armar o Comparar Presupuestos por Texto, Micrófono o Audio
                  </h2>
                </div>

                {/* Label directo para ingresar el valor del dólar al día */}
                <div className="bg-slate-950 border border-emerald-500/40 rounded-xl px-3.5 py-2 flex items-center gap-2.5">
                  <label htmlFor="daily-dollar-label" className="text-xs font-bold text-emerald-300 whitespace-nowrap">
                    Dólar al día ($):
                  </label>
                  <input
                    id="daily-dollar-label"
                    type="number"
                    min="1"
                    value={usdToArsRate}
                    onChange={(e) => {
                      setFxMode('manual');
                      setUsdToArsRate(Number(e.target.value) || 0);
                    }}
                    className="w-24 bg-slate-900 border border-slate-700 focus:border-emerald-400 rounded-lg px-2.5 py-1 text-sm font-black text-emerald-400 text-right focus:outline-none"
                  />
                </div>
              </div>

              {/* Entrada por Texto (ideal para PC sin micrófono) */}
              <div className="mb-4 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="tech-text-input" className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <Keyboard className="w-4 h-4" /> Escribir pedido (sin necesidad de micrófono)
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setTechTextPrompt(
                          'Presupuestá armar una PC de oficina/estudio completa con procesador, mother, 16GB RAM, SSD 500GB, fuente, gabinete y mano de obra'
                        )
                      }
                      className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded"
                    >
                      Ejemplo PC
                    </button>
                    {techTextPrompt && (
                      <button
                        type="button"
                        onClick={() => setTechTextPrompt('')}
                        className="text-xs text-slate-400 hover:text-rose-400 px-2 py-1"
                      >
                        Borrar texto
                      </button>
                    )}
                  </div>
                </div>
                <textarea
                  id="tech-text-input"
                  rows={2}
                  value={techTextPrompt}
                  onChange={(e) => setTechTextPrompt(e.target.value)}
                  placeholder='Ej: "Instalar 4 cámaras IP exteriores con NVR, disco 1TB, switch PoE, 80m cable UTP y mano de obra"'
                  className="w-full bg-slate-900 border border-slate-700 focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center text-center">
                  {!isRecording ? (
                    <button
                      onClick={startRecording}
                      className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center justify-center shadow-lg shadow-emerald-500/20 transition transform hover:scale-105"
                    >
                      <Mic className="w-6 h-6" />
                    </button>
                  ) : (
                    <button
                      onClick={stopRecording}
                      className="w-14 h-14 rounded-full bg-rose-500 hover:bg-rose-400 text-white flex items-center justify-center animate-pulse"
                    >
                      <Square className="w-6 h-6" />
                    </button>
                  )}
                  <p className="mt-2.5 font-semibold text-sm">
                    {isRecording ? `Grabando... ${recordingSeconds}s (Tocá para detener)` : 'Opcional: grabar por micrófono'}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Si tu PC no tiene micrófono, usá el cuadro de texto de arriba
                  </p>
                </div>

                <label className="bg-slate-950 border border-dashed border-slate-700 hover:border-emerald-500 rounded-xl p-4 flex flex-col items-center justify-center text-center cursor-pointer transition">
                  <div className="w-14 h-14 rounded-full bg-slate-800 text-emerald-400 flex items-center justify-center">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="mt-2.5 font-semibold text-sm">Subir grabación o nota de voz</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Soporta audios de WhatsApp (.ogg, .mp3, .m4a, .wav, .webm)
                  </p>
                  <input type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>

              <div className="mt-4 bg-slate-800/60 border border-slate-700 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Play className="w-5 h-5 text-emerald-400" />
                  <div>
                    <p className="text-sm font-medium text-white">
                      {audioFileName ||
                        (techTextPrompt.trim()
                          ? 'Pedido listo por texto'
                          : 'Escribí tu pedido, grabá un audio o subí un archivo')}
                    </p>
                    {audioUrl && <audio controls src={audioUrl} className="h-8 mt-1" />}
                  </div>
                </div>

                <button
                  onClick={processTechInput}
                  disabled={isProcessingAI}
                  className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-bold px-5 py-2.5 rounded-xl flex items-center gap-2 transition"
                >
                  <Sparkles className="w-4 h-4" />
                  {isProcessingAI ? 'Calculando presupuesto completo...' : 'Generar Nuevo Presupuesto'}
                </button>
              </div>

              {generatedQuote && (
                <div className="mt-6 bg-slate-950 border border-emerald-500/40 rounded-xl p-5 space-y-4">
                  <div className="flex flex-wrap justify-between items-start gap-4 border-b border-slate-800 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-full font-semibold">
                          Presupuesto Seleccionado • {city}
                        </span>
                        <button
                          type="button"
                          onClick={addManualQuoteItem}
                          className="text-xs bg-slate-800 hover:bg-slate-700 text-emerald-300 px-2.5 py-0.5 rounded font-semibold"
                        >
                          + Agregar ítem
                        </button>
                        <button
                          type="button"
                          onClick={clearSavedQuote}
                          className="text-xs text-slate-400 hover:text-rose-400 px-2 py-0.5 rounded border border-slate-800"
                        >
                          Limpiar actual
                        </button>
                      </div>
                      <h3 className="text-lg font-bold text-white mt-2">{generatedQuote.title}</h3>
                      <p className="text-xs text-slate-400 italic mt-1">"{generatedQuote.detectedSpeech}"</p>
                    </div>

                    <div className="text-right space-y-1">
                      <p className="text-xs text-slate-400">Total en USD</p>
                      <p className="text-xl font-bold text-sky-400">${quoteTotalUsd} USD</p>
                      <p className="text-xs text-slate-400 pt-1">Total Final en Pesos (ARS)</p>
                      <p className="text-2xl font-black text-emerald-400">{formatArs(quoteTotalArs)}</p>
                    </div>
                  </div>

                  {/* Selector de Cotización Dólar -> Pesos */}
                  <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-slate-300">Tipo de cambio (USD → ARS):</span>
                      <button
                        type="button"
                        onClick={() => handleFxModeChange('oficial')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                          fxMode === 'oficial'
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        Oficial ($1.655)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFxModeChange('blue')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                          fxMode === 'blue'
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        Blue ($1.680)
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <label htmlFor="usd-rate-input" className="text-xs text-slate-400">
                        Cotización usada ($):
                      </label>
                      <input
                        id="usd-rate-input"
                        type="number"
                        min="1"
                        value={usdToArsRate}
                        onChange={(e) => {
                          setFxMode('manual');
                          setUsdToArsRate(Number(e.target.value) || 0);
                        }}
                        className="w-24 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-sm font-bold text-emerald-400 text-right"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-xs text-slate-400 uppercase border-b border-slate-800">
                        <tr>
                          <th className="py-2">Concepto / Hardware</th>
                          <th className="py-2">Origen Económico</th>
                          <th className="py-2 text-right">Cant.</th>
                          <th className="py-2 text-right">Unit. USD</th>
                          <th className="py-2 text-right">Subtotal USD</th>
                          <th className="py-2 text-right">Subtotal ARS</th>
                          <th className="py-2 text-right"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {generatedQuote.items.map((item, idx) => {
                          const qty = Number(item.qty || 1);
                          const unit = Number(item.unitPrice || 0);
                          const subUsd = qty * unit;
                          const subArs = Math.round(subUsd * activeRate);
                          return (
                            <tr key={idx}>
                              <td className="py-2.5 pr-2">
                                <input
                                  type="text"
                                  value={item.desc}
                                  onChange={(e) => updateQuoteItemField(idx, 'desc', e.target.value)}
                                  className="w-full min-w-[180px] bg-slate-900/80 border border-slate-800 focus:border-emerald-500 rounded px-2 py-1 text-sm font-medium text-slate-200"
                                />
                              </td>
                              <td className="py-2.5 text-xs text-emerald-400">{item.source}</td>
                              <td className="py-2.5 text-right">
                                <input
                                  type="number"
                                  min="1"
                                  value={qty}
                                  onChange={(e) => updateQuoteItemField(idx, 'qty', e.target.value)}
                                  className="w-14 bg-slate-900 border border-slate-700 rounded px-1.5 py-1 text-right text-xs"
                                />
                              </td>
                              <td className="py-2.5 text-right">
                                <input
                                  type="number"
                                  min="0"
                                  value={unit}
                                  onChange={(e) => updateQuoteItemField(idx, 'unitPrice', e.target.value)}
                                  className="w-20 bg-slate-900 border border-slate-700 rounded px-1.5 py-1 text-right text-xs font-semibold text-sky-300"
                                />
                              </td>
                              <td className="py-2.5 text-right font-bold text-sky-400">${subUsd}</td>
                              <td className="py-2.5 text-right font-bold text-emerald-400">{formatArs(subArs)}</td>
                              <td className="py-2.5 text-right pl-2">
                                <button
                                  type="button"
                                  onClick={() => removeQuoteItem(idx)}
                                  title="Quitar ítem"
                                  className="text-slate-500 hover:text-rose-400 p-1"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 flex-1 min-w-[220px]">
                      <Mail className="w-4 h-4 text-slate-400" />
                      <select
                        value={selectedClientEmail}
                        onChange={(e) => setSelectedClientEmail(e.target.value)}
                        className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm w-full"
                      >
                        {clientsDB.length === 0 ? (
                          <option value="">No hay correos guardados todavía</option>
                        ) : (
                          clientsDB.map((c) => (
                            <option key={c.id} value={c.email}>
                              {c.name} ({c.email})
                            </option>
                          ))
                        )}
                      </select>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={downloadPrintablePdf}
                        className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-3.5 py-2 rounded-lg flex items-center gap-1.5 text-sm shadow"
                      >
                        <FileDown className="w-4 h-4" /> Descargar PDF / Imprimir
                      </button>

                      <button
                        type="button"
                        onClick={copyQuoteToClipboard}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-3.5 py-2 rounded-lg flex items-center gap-1.5 text-sm"
                      >
                        <Copy className="w-4 h-4" /> Copiar Texto
                      </button>

                      <button
                        type="button"
                        onClick={sendQuoteEmail}
                        disabled={!selectedClientEmail}
                        className="bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-bold px-4 py-2 rounded-lg flex items-center gap-2 text-sm"
                      >
                        <Send className="w-4 h-4" /> Enviar por Email
                      </button>
                    </div>
                  </div>

                  {emailSentToast && (
                    <div className="bg-emerald-500/20 border border-emerald-500 text-emerald-200 px-4 py-2 rounded-lg text-sm flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{emailSentToast}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Comparativa de Presupuestos Anteriores */}
              {allComparableQuotes.length > 1 && (
                <div className="mt-6 bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <History className="w-4 h-4 text-sky-400" />
                      Comparar Presupuestos Generados (Elegí cuál usar o imprimir)
                    </h4>
                    {quotesHistory.length > 0 && (
                      <button
                        type="button"
                        onClick={clearHistoryQuotes}
                        className="text-xs text-slate-400 hover:text-rose-400"
                      >
                        Borrar anteriores
                      </button>
                    )}
                  </div>

                  <div className="grid md:grid-cols-2 gap-3">
                    {allComparableQuotes.map((q, idx) => {
                      const totalUsd = calcQuoteUsd(q);
                      const totalArs = Math.round(totalUsd * activeRate);
                      const isCheapest = totalUsd === lowestUsdAmount;
                      return (
                        <div
                          key={q.id || idx}
                          className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2 ${
                            q.isCurrent
                              ? 'bg-emerald-950/20 border-emerald-500/60'
                              : 'bg-slate-900 border-slate-800'
                          }`}
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5 mb-1">
                              {q.isCurrent && (
                                <span className="text-[11px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                                  En pantalla
                                </span>
                              )}
                              {isCheapest && (
                                <span className="text-[11px] bg-sky-500/20 text-sky-300 px-2 py-0.5 rounded-full font-bold">
                                  Más económico
                                </span>
                              )}
                              {q.createdAt && (
                                <span className="text-[11px] text-slate-500">{q.createdAt}</span>
                              )}
                            </div>
                            <p className="text-sm font-bold text-white">{q.title}</p>
                            <p className="text-xs text-slate-400">
                              {q.items?.length || 0} ítems • Total:{' '}
                              <strong className="text-sky-400">${totalUsd} USD</strong> ({formatArs(totalArs)})
                            </p>
                          </div>

                          <div className="flex items-center justify-end gap-2 pt-1">
                            {!q.isCurrent && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => selectQuoteFromHistory(q)}
                                  className="text-xs bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-slate-200 font-bold px-3 py-1 rounded-lg transition"
                                >
                                  Seleccionar este
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteQuoteFromHistory(q.id)}
                                  title="Eliminar del historial"
                                  className="text-xs text-slate-500 hover:text-rose-400 p-1"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>

            <div className="grid lg:grid-cols-2 gap-6">
              <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-white flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-emerald-400" /> Tu Mano de Obra (Carga Única)
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      value={percentIncrease}
                      onChange={(e) => setPercentIncrease(e.target.value)}
                      className="w-14 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-center"
                    />
                    <button
                      type="button"
                      onClick={applyIncreaseToCurrentQuote}
                      className="bg-slate-800 hover:bg-slate-700 text-xs px-2.5 py-1.5 rounded font-semibold flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" /> +% Actualizar
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {laborRates.map((rate) => (
                    <div key={rate.id} className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                      <span className="text-sm text-slate-200">{rate.service}</span>
                      <div className="flex items-center gap-1">
                        <span className="text-slate-400 text-sm">$</span>
                        <input
                          type="number"
                          value={rate.price}
                          onChange={(e) =>
                            setLaborRates(
                              laborRates.map((r) => (r.id === rate.id ? { ...r, price: Number(e.target.value) } : r))
                            )
                          }
                          className="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-right font-bold text-emerald-400 text-sm"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <h3 className="font-bold text-white flex items-center gap-2 mb-4">
                  <Search className="w-5 h-5 text-emerald-400" /> Tus Productos vs. Mejor Precio en {city}
                </h3>
                <div className="space-y-2.5">
                  {productsDB.map((prod) => (
                    <div key={prod.id} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-white">{prod.name}</p>
                        <p className="text-xs text-slate-400">
                          Tu proveedor habitual: <span className="line-through">${prod.myCost}</span> •{' '}
                          <span className="text-emerald-400 font-semibold">
                            Más barato en {prod.bestStore}: ${prod.bestMarketPrice}
                          </span>
                        </p>
                      </div>
                      <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-1 rounded font-bold">
                        Ahorrás ${prod.myCost - prod.bestMarketPrice}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="font-bold text-white">Agenda de Clientes para Envío Directo</h3>
                <button
                  type="button"
                  onClick={loadClientsFromSupabase}
                  className="text-xs bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded font-semibold flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> {isLoadingClients ? 'Sincronizando...' : 'Sincronizar'}
                </button>
              </div>
              <form onSubmit={addClient} className="flex flex-wrap gap-2 mb-4">
                <input
                  type="text"
                  placeholder="Nombre o Empresa"
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm flex-1 min-w-[180px]"
                />
                <input
                  type="email"
                  placeholder="correo@cliente.com"
                  value={newClientEmail}
                  onChange={(e) => setNewClientEmail(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm flex-1 min-w-[200px]"
                />
                <button type="submit" className="bg-emerald-500 text-slate-950 font-bold px-4 py-2 rounded-lg text-sm flex items-center gap-1">
                  <Plus className="w-4 h-4" /> Guardar Cliente
                </button>
              </form>

              {clientSyncError && (
                <div className="mb-3 bg-rose-950/70 border border-rose-500 text-rose-200 px-3 py-2 rounded-lg text-xs">
                  {clientSyncError}
                </div>
              )}

              {clientsDB.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No hay correos guardados todavía. Cargá tu correo arriba y tocá Guardar Cliente.
                </p>
              ) : (
                <div className="grid sm:grid-cols-3 gap-3">
                  {clientsDB.map((c) => (
                    <div key={c.id} className="bg-slate-950 border border-slate-800 p-3 rounded-xl flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm text-white">{c.name}</p>
                        <p className="text-xs text-sky-400 break-all">{c.email}</p>
                        <p className="text-xs text-slate-500 mt-1">{c.notes}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteClient(c.id, c.email)}
                        title="Borrar correo"
                        className="text-slate-400 hover:text-rose-400 p-1 rounded transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ==================== SOLAPA 2: CLIENTE & DIY ==================== */}
        {activeTab === 'cliente' && (
          <div className="space-y-6">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-xs uppercase font-bold text-sky-400">
                    Asistente IA para Usuarios • Zona activa: {city}
                  </span>
                  <h2 className="text-2xl font-bold text-white mt-1">
                    Contanos qué querés armar, reparar o instalar
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">
                    Escribí tu pedido desde la compu o grabá un audio. La IA arma tu lista económica para{' '}
                    <strong>{city}</strong>, te guía paso a paso o te conecta con técnicos de tu zona.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={detectUserLocationByGps}
                  disabled={isLocatingGps}
                  className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-emerald-300 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  {isLocatingGps ? 'Detectando GPS...' : 'Actualizar mi ubicación GPS'}
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setClientModeType('diy')}
                  className={`p-4 rounded-xl border text-left transition ${
                    clientModeType === 'diy'
                      ? 'bg-sky-500/15 border-sky-400 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <p className="font-bold text-sm">🛠️ Lo instalo / armo yo mismo (DIY)</p>
                  <p className="text-xs mt-1 opacity-80">
                    Lista completa de compras (USD y ARS) + guía de instalación paso a paso
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setClientModeType('pro')}
                  className={`p-4 rounded-xl border text-left transition ${
                    clientModeType === 'pro'
                      ? 'bg-emerald-500/15 border-emerald-400 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <p className="font-bold text-sm">👷 Quiero presupuestos de técnicos de mi zona</p>
                  <p className="text-xs mt-1 opacity-80">
                    Resumen listo + contacto directo con técnicos verificados en {city}
                  </p>
                </button>
              </div>

              {/* Cuadro de Texto para PC sin micrófono */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="client-text-input" className="text-xs font-bold uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                    <Keyboard className="w-4 h-4" /> Escribí lo que necesitás
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setClientTextPrompt(
                          'Quiero poner 2 cámaras de seguridad en el patio y entrada con grabación y verlas desde el celular'
                        )
                      }
                      className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded"
                    >
                      Ejemplo Cámaras
                    </button>
                    {clientTextPrompt && (
                      <button
                        type="button"
                        onClick={() => setClientTextPrompt('')}
                        className="text-xs text-slate-400 hover:text-rose-400 px-2 py-1"
                      >
                        Borrar
                      </button>
                    )}
                  </div>
                </div>

                <textarea
                  id="client-text-input"
                  rows={2}
                  value={clientTextPrompt}
                  onChange={(e) => setClientTextPrompt(e.target.value)}
                  placeholder='Ej: "Quiero armar una PC económica para estudiar y navegar rápido, o mejorar el Wi-Fi de mi casa de dos plantas"'
                  className="w-full bg-slate-900 border border-slate-700 focus:border-sky-400 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none"
                />

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={isRecording ? stopRecording : startRecording}
                    className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 ${
                      isRecording ? 'bg-rose-500 text-white animate-pulse' : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                    }`}
                  >
                    <Mic className="w-4 h-4" />
                    {isRecording ? `Detener (${recordingSeconds}s)` : 'Grabar por voz'}
                  </button>

                  <label className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-semibold cursor-pointer flex items-center gap-2">
                    <Upload className="w-4 h-4" /> Subir audio
                    <input type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
                  </label>

                  <button
                    type="button"
                    onClick={processClientInput}
                    disabled={isProcessingAI}
                    className="ml-auto bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-sm flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    {isProcessingAI ? 'Analizando pedido...' : 'Armar Solución con IA'}
                  </button>
                </div>

                {audioFileName && (
                  <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center gap-3">
                    <span className="text-xs text-slate-300 font-medium">{audioFileName}</span>
                    {audioUrl && <audio controls src={audioUrl} className="h-8" />}
                  </div>
                )}
              </div>

              {clientProjectResult && (
                <div className="grid lg:grid-cols-2 gap-5 pt-2">
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-3">
                      <div>
                        <h3 className="font-bold text-sky-400 flex items-center gap-2">
                          <Camera className="w-5 h-5" /> {clientProjectResult.summary}
                        </h3>
                        <p className="text-xs text-slate-400 italic mt-1">
                          "{clientProjectResult.detectedRequest}"
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs text-slate-400">Estimado materiales</p>
                        <p className="text-sm font-bold text-sky-400">${clientTotalUsd} USD</p>
                        <p className="text-base font-black text-emerald-400">{formatArs(clientTotalArs)}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {clientProjectResult.shoppingList.map((item, idx) => {
                        const subUsd = Number(item.qty || 1) * Number(item.unitPriceUsd || 0);
                        const subArs = Math.round(subUsd * activeRate);
                        return (
                          <div
                            key={idx}
                            className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex justify-between items-center gap-2"
                          >
                            <div>
                              <p className="text-sm font-medium text-white">
                                {item.part} <span className="text-xs text-slate-400">(x{item.qty})</span>
                              </p>
                              <p className="text-xs text-emerald-400">{item.store}</p>
                            </div>
                            <div className="text-right whitespace-nowrap">
                              <p className="font-bold text-sm text-sky-300">${subUsd} USD</p>
                              <p className="text-xs text-emerald-400 font-semibold">{formatArs(subArs)}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                    <h3 className="font-bold text-emerald-400">
                      {clientModeType === 'diy'
                        ? '📋 Guía de Instalación Paso a Paso'
                        : `👷 Técnicos en tu Zona (${city})`}
                    </h3>

                    {clientModeType === 'diy' ? (
                      <ul className="space-y-2.5 text-sm text-slate-300">
                        {clientProjectResult.diySteps.map((step, i) => (
                          <li key={i} className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                            <span className="font-bold text-sky-400 mr-1.5">Paso {i + 1}:</span>
                            {step.replace(/^paso\s*\d+[:.-]?\s*/i, '')}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 p-3 rounded-lg border border-slate-800">
                          <p className="text-xs text-slate-300">
                            Copiá el resumen ya armado para enviárselo por WhatsApp o mensaje a un técnico:
                          </p>
                          <button
                            type="button"
                            onClick={copyClientRequest}
                            className="bg-slate-800 hover:bg-slate-700 text-emerald-300 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                          >
                            <Copy className="w-3.5 h-3.5" /> Copiar pedido
                          </button>
                        </div>

                        {clientCopyToast && (
                          <p className="text-xs text-emerald-400 font-semibold">{clientCopyToast}</p>
                        )}

                        <div className="space-y-2.5">
                          {techniciansForActiveZone.map((tech) => (
                            <div
                              key={tech.id}
                              className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl flex flex-wrap items-center justify-between gap-3"
                            >
                              <div>
                                <p className="text-sm font-bold text-white">{tech.name}</p>
                                <p className="text-xs text-emerald-400">
                                  {tech.zoneDetail || tech.city} • ★ {tech.rating}
                                </p>
                                <p className="text-xs text-slate-400 mt-0.5">{tech.specialty}</p>
                              </div>

                              <a
                                href={`tel:${tech.phone}`}
                                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-4 py-2 rounded-xl flex items-center gap-1.5 text-xs"
                              >
                                <Phone className="w-3.5 h-3.5" /> Llamar Ahora
                              </a>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Listado permanente de técnicos de la zona activa */}
              <div className="pt-4 border-t border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    Técnicos y Locales Disponibles en {city}
                  </h3>
                  <span className="text-xs text-slate-400">
                    Filtrado automático según ubicación del celular
                  </span>
                </div>

                <div className="grid md:grid-cols-2 gap-3">
                  {techniciansForActiveZone.map((tech) => (
                    <div
                      key={tech.id}
                      className="bg-slate-950 border border-slate-800 hover:border-emerald-500/40 rounded-xl p-4 flex items-center justify-between gap-3"
                    >
                      <div>
                        <span className="text-[11px] font-bold uppercase text-emerald-400">
                          {tech.category} • {tech.zoneDetail || tech.city}
                        </span>
                        <h4 className="text-sm font-bold text-white mt-0.5">{tech.name}</h4>
                        <p className="text-xs text-slate-400 mt-0.5">{tech.specialty}</p>
                        <p className="text-xs text-amber-400 mt-1">★ {tech.rating} • {tech.badge}</p>
                      </div>

                      <a
                        href={`tel:${tech.phone}`}
                        className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-4 py-2.5 rounded-xl flex items-center gap-1.5 text-xs shrink-0"
                      >
                        <Phone className="w-3.5 h-3.5" /> Llamar
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ==================== SOLAPA 3: RADAR GAMING ==================== */}
        {activeTab === 'gaming' && (
          <div className="space-y-5">
            <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-900 border border-indigo-500/30 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                    Radar en Tiempo Real • Físico & Digital
                  </span>
                  <h2 className="text-xl font-bold text-white mt-0.5">
                    Últimos Lanzamientos en Consolas y PC + Chequeo de Hardware
                  </h2>
                  <p className="text-xs text-slate-300 mt-1">
                    Activá la campana para recibir alerta apenas salga un juego o entre stock físico en locales de {city}.
                  </p>
                </div>
                <div className="flex gap-2">
                  {['todos', 'fisico', 'digital'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setGamingFilter(f)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase ${
                        gamingFilter === f ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={gamingSearch}
                  onChange={(e) => setGamingSearch(e.target.value)}
                  placeholder="Buscar juego, consola o placa de video (ej: GTA, Cyberpunk, PS5, RTX)..."
                  className="w-full bg-slate-950 border border-slate-700 focus:border-indigo-400 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              {gamesList
                .filter((g) => gamingFilter === 'todos' || g.format.toLowerCase().includes(gamingFilter))
                .filter((g) => {
                  const q = gamingSearch.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    g.title.toLowerCase().includes(q) ||
                    g.platform.toLowerCase().includes(q) ||
                    g.pcCheck.toLowerCase().includes(q)
                  );
                })
                .map((game) => {
                  const isSub = alertSubscribed.includes(game.id);
                  return (
                    <div key={game.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300">
                            {game.platform}
                          </span>
                          <span className="text-xs text-emerald-400 font-semibold">{game.format}</span>
                        </div>
                        <h3 className="font-bold text-lg text-white">{game.title}</h3>
                        <p className="text-xs text-amber-400 font-semibold mt-1">🔥 {game.status}</p>

                        <div className="mt-4 space-y-2 text-xs bg-slate-950 p-3 rounded-xl border border-slate-800">
                          <p className="text-slate-300">
                            <Cpu className="w-3.5 h-3.5 inline mr-1 text-sky-400" />
                            <strong>Rendimiento:</strong> {game.pcCheck}
                          </p>
                          <p className="text-slate-300">
                            <DollarSign className="w-3.5 h-3.5 inline mr-1 text-emerald-400" />
                            <strong>Mejor precio:</strong> {game.cheapestStore}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() =>
                          setAlertSubscribed(
                            isSub ? alertSubscribed.filter((id) => id !== game.id) : [...alertSubscribed, game.id]
                          )
                        }
                        className={`mt-4 w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ${
                          isSub
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-indigo-500 hover:bg-indigo-400 text-white'
                        }`}
                      >
                        <Bell className="w-4 h-4" />
                        {isSub ? 'Alerta Activada (Te avisamos)' : 'Activar Alerta de Lanzamiento / Stock'}
                      </button>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* ==================== SOLAPA 4: GUÍA LOCAL ==================== */}
        {activeTab === 'guia' && (
          <div className="space-y-5">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Guía de Técnicos y Negocios {showAllCities ? '(Todas las zonas)' : `en ${city}`}
                  </h2>
                  <p className="text-sm text-slate-400">
                    Tocá el botón verde para llamar directo desde tu teléfono sin agendar el número.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAllCities((prev) => !prev)}
                    className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg font-semibold"
                  >
                    {showAllCities ? `Filtrar solo ${city}` : 'Ver todas las zonas'}
                  </button>
                </div>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={directorySearch}
                  onChange={(e) => setDirectorySearch(e.target.value)}
                  placeholder="Filtrar por especialidad, localidad o local (ej: cámaras, PC gamer, redes, Neuquén)..."
                  className="w-full bg-slate-950 border border-slate-700 focus:border-emerald-500 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {(showAllCities ? localDirectory : techniciansForActiveZone)
                .filter((item) => {
                  const q = directorySearch.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    item.name.toLowerCase().includes(q) ||
                    item.specialty.toLowerCase().includes(q) ||
                    item.city.toLowerCase().includes(q) ||
                    (item.zoneDetail || '').toLowerCase().includes(q)
                  );
                })
                .map((item) => (
                  <div
                    key={item.id}
                    className="bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-5 flex flex-col justify-between transition"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase text-emerald-400 flex items-center gap-1">
                          <ShieldCheck className="w-4 h-4" /> {item.category}
                        </span>
                        <span className="text-xs bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded-full">
                          {item.zoneDetail || item.city}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-white mt-2">{item.name}</h3>
                      <p className="text-xs text-amber-400 font-semibold mt-0.5">★ {item.rating} • {item.badge}</p>
                      <p className="text-sm text-slate-300 mt-2">{item.specialty}</p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs text-slate-400">Teléfono directo</p>
                        <p className="text-sm font-bold text-white">{item.displayPhone}</p>
                      </div>

                      <a
                        href={`tel:${item.phone}`}
                        className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-5 py-2.5 rounded-xl flex items-center gap-2 text-sm shadow-lg shadow-emerald-500/20 transition"
                      >
                        <Phone className="w-4 h-4" /> Llamar Ahora
                      </a>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
