import React, { useState, useEffect, useCallback } from 'react';
import { LetterSegment } from './components/LetterSegment';
import { SuggestionPanel } from './components/SuggestionPanel';
import { TextSegment, LoadingState } from './types';
import { getSuggestions } from './services/geminiService';
import { FileText, Printer, PenTool, CheckCircle2, Layers, ChevronDown, Briefcase, FileSignature } from 'lucide-react';

const TEMPLATES: Record<string, TextSegment[]> = {
  admin: [
    // --- LETTRE ADMINISTRATIVE (Demande d'attestation) ---
    { id: 'obj_label', text: 'Objet : ', isInteractive: false },
    { 
      id: '1', 
      text: 'Demande d’attestation', 
      isInteractive: true, 
      category: 'variable',
      label: 'Objet (Variable)',
      analysis: {
        description: "Le sujet spécifique de cette lettre.",
        role: "Variable selon le besoin.",
        usage: "À modifier selon la nature exacte de votre demande (attestation, rendez-vous, réclamation...).",
        arabicContent: "هذا الجزء متغير حسب الموضوع (شهادة، وثيقة، طلب إذن...).\nمتى يُكتب: في أعلى الرسالة لتحديد الغرض مباشرة."
      },
      alternatives: ['Demande de certificat de scolarité', 'Demande de relevé de notes']
    },
    { id: 'break1', text: '\n\n', isInteractive: false }, 

    { 
      id: '2', 
      text: 'Madame, Monsieur,', 
      isInteractive: true, 
      category: 'standard',
      label: '1️⃣ التحية (Standard)',
      analysis: {
        description: "Formule d'appel standard et inclusive.",
        role: "Marque le respect envers le destinataire inconnu.",
        usage: "Utilisez cette formule au tout début de la lettre lorsque vous ne connaissez pas le nom ou le genre précis du destinataire.",
        arabicContent: "يمكن إعادة استخدامها في معظم الرسائل الرسمية بغض النظر عن الموضوع.\nمتى تُقال: في بداية الرسالة إذا كنت لا تعرف اسم المستلم."
      },
      alternatives: ['Monsieur le Directeur,', 'Madame la Responsable,']
    },
    { id: 'break2', text: '\n\n', isInteractive: false },

    { 
      id: '3', 
      text: 'Je me permets de vous adresser cette lettre afin de ', 
      isInteractive: true, 
      category: 'standard',
      label: '2️⃣ المقدمة الرسمية (Standard)',
      analysis: {
        description: "Phrase d'ouverture formelle classique.",
        role: "Introduit l'objet de la lettre avec politesse.",
        usage: "À placer systématiquement dans le premier paragraphe pour exposer la raison de votre écrit.",
        arabicContent: "هذه الصياغة ثابتة تقريبًا لكل رسالة رسمية عندما تريد تقديم طلب رسمي.\nمتى تُقال: في الجملة الأولى للدخول في الموضوع بأسلوب مهذب.\n\nJe me permets → أسمح لنفسي"
      },
      alternatives: ['J\'ai l\'honneur de vous écrire pour', 'Par la présente, je souhaite']
    },
    
    { 
      id: '4', 
      text: 'solliciter', 
      isInteractive: true, 
      category: 'standard',
      label: 'Mot-clé (Standard)',
      analysis: {
        description: "Verbe soutenu signifiant 'demander'.",
        role: "Exprime une requête officielle.",
        usage: "Utilisé pour formuler une demande administrative ou hiérarchique (emploi, document, autorisation).",
        arabicContent: "solliciter → طلب\nمتى تُقال: عندما تطلب شيئًا من جهة رسمية أو مدير."
      },
      alternatives: ['demander', 'requérir']
    },
    
    { id: 'space1', text: ' la délivrance de ', isInteractive: false },

    { 
      id: '5', 
      text: 'mon attestation d’inscription pour l’année universitaire 2025-2026.', 
      isInteractive: true, 
      category: 'variable',
      label: 'Détail (Variable)',
      analysis: {
        description: "Précision sur le document ou le service demandé.",
        role: "Détail variable.",
        usage: "Remplacez ce texte par le nom exact du document dont vous avez besoin (relevé de notes, diplôme, certificat).",
        arabicContent: "الجزء المتغير الذي يحدد الوثيقة المطلوبة.\nمتى يُكتب: بعد فعل الطلب مباشرة لتحديد ماهية الطلب بدقة."
      },
      alternatives: ['mon certificat de scolarité.', 'mon relevé de notes.']
    },
    { id: 'break3', text: '\n\n', isInteractive: false },

    { 
      id: '6', 
      text: 'J’ai déjà déposé', 
      isInteractive: true, 
      category: 'standard',
      label: 'Contexte (Standard)',
      analysis: {
        description: "Formule de rappel d'action passée.",
        role: "Prouve que les démarches préliminaires ont été faites.",
        usage: "À utiliser quand vous avez déjà effectué une action (envoi de dossier, paiement) mais que le résultat se fait attendre.",
        arabicContent: "عبارة تتكرر عند الإشارة إلى إجراء تم اتخاذه مسبقًا.\nمتى تُقال: لتذكير المستلم بأنك قمت بواجبك وتنتظر الرد."
      },
      alternatives: ['J\'ai précédemment transmis', 'Mon dossier contenant']
    },
    
    { 
      id: 'body_var_1', 
      text: ' l’ensemble des documents nécessaires,', 
      isInteractive: true, 
      category: 'variable', 
      label: 'Détail (Variable)',
      analysis: {
        description: "Description des pièces fournies.",
        role: "Justification.",
        usage: "À modifier si vous n'avez déposé qu'une partie du dossier ou un document spécifique.",
        arabicContent: "وصف لما قدمته سابقًا.\nمتى يُكتب: لسرد ما قمت بإرساله أو تسليمه."
      },
      alternatives: ['toutes les pièces requises,', 'mon dossier complet,']
    },
    { id: 'body_conn_1', text: ' toutefois je n’ai pas encore reçu ', isInteractive: false },
    { 
      id: 'body_var_2', 
      text: 'de confirmation.', 
      isInteractive: true, 
      category: 'variable', 
      label: 'Détail (Variable)',
      analysis: {
        description: "L'objet manquant ou le problème.",
        role: "Motif de la relance.",
        usage: "Indiquez ici ce qui vous manque (réponse, accusé de réception, validation).",
        arabicContent: "الشيء الذي لم تستلمه بعد.\nمتى يُكتب: لتوضيح المشكلة أو سبب الكتابة مرة أخرى."
      },
      alternatives: ['de réponse.', 'd\'accusé de réception.']
    },
    
    { id: 'break4', text: '\n\n', isInteractive: false },

    { 
      id: '7', 
      text: 'Je vous saurais gré de bien vouloir', 
      isInteractive: true, 
      category: 'standard',
      label: 'Formule de demande (Standard)',
      analysis: {
        description: "Formule de politesse conditionnelle très soignée.",
        role: "Adoucit l'ordre ou la demande d'action.",
        usage: "Indispensable pour demander une action au destinataire sans donner d'ordre direct.",
        arabicContent: "عبارة معيارية للطلب بأدب شديد.\nمتى تُقال: عندما تريد من الشخص الآخر القيام بعمل ما (التحقق، الرد).\nJe vous saurais gré → سأكون ممتنًا لكم"
      },
      alternatives: ['Je vous prie de bien vouloir', 'Pourriez-vous, s\'il vous plaît,']
    },
    
    { id: 'space2', text: ' ', isInteractive: false },

    { 
      id: '8', 
      text: 'vérifier l’état de mon dossier', 
      isInteractive: true, 
      category: 'standard',
      label: 'Action récurrente (Standard)',
      analysis: {
        description: "Action administrative commune.",
        role: "Demande de vérification.",
        usage: "Utilisé en cas de retard ou de silence administratif.",
        arabicContent: "غالبًا ما تتكرر بصياغات مشابهة حسب نوع الطلب.\nمتى تُقال: عند الاستفسار عن تقدم المعاملة."
      },
      alternatives: ['faire le point sur ma demande', 'contrôler mon dossier']
    },

    { id: 'conn_3', text: ' et m’informer de la date à laquelle je pourrai récupérer ', isInteractive: false },
    
    { 
      id: 'var_end', 
      text: 'l’attestation.', 
      isInteractive: true, 
      category: 'variable', 
      label: 'Variable',
      analysis: {
        description: "Rappel de l'objet de la demande.",
        role: "Conclusion de la phrase.",
        usage: "Doit correspondre au document mentionné au début de la lettre.",
        arabicContent: "تكرار لاسم الوثيقة المطلوبة.\nمتى يُكتب: في نهاية جملة الطلب لتأكيد ما تريده."
      },
      alternatives: ['le document.', 'ma carte d\'étudiant.']
    },

    { id: 'break5', text: '\n\n', isInteractive: false },

    { 
      id: '9', 
      text: 'Veuillez agréer, Madame, Monsieur, l’expression de mes salutations distinguées.', 
      isInteractive: true, 
      category: 'standard',
      label: '3️⃣ الخاتمة (Standard)',
      analysis: {
        description: "Formule de politesse finale (Salutations).",
        role: "Clôture officielle de la lettre.",
        usage: "Cette phrase se place obligatoirement à la fin de la lettre, juste avant la signature, pour prendre congé avec respect.",
        arabicContent: "هذه الصيغة الرسمية تعتبر معيارية.\nمتى تُقال: في ختام الرسالة تمامًا قبل التوقيع."
      },
      alternatives: ['Je vous prie d’agréer, Madame, Monsieur, mes salutations respectueuses.']
    },
    { id: 'break6', text: '\n\n', isInteractive: false },

    { 
      id: '10', 
      text: 'Signature\nNom et Prénom', 
      isInteractive: true, 
      category: 'standard',
      label: '4️⃣ الإمضاء (Standard)',
      analysis: {
        description: "Espace réservé à l'identification de l'expéditeur.",
        role: "Authentifie la lettre.",
        usage: "En bas à droite (ou à gauche selon le style), pour valider le document.",
        arabicContent: "ثابتة في جميع الرسائل.\nمتى تُكتب: في النهاية لتوضيح هوية المرسل."
      },
      alternatives: []
    },
  ],
  official: [
    // --- LETTRE OFFICIELLE (Candidature / Motivation) ---
    { id: 'off_obj_label', text: 'Objet : ', isInteractive: false },
    { 
      id: 'off_1', 
      text: 'Candidature spontanée', 
      isInteractive: true, 
      category: 'variable',
      label: 'Objet (Variable)',
      analysis: {
        description: "Sujet de la candidature.",
        role: "Variable selon le poste visé.",
        usage: "Précisez ici s'il s'agit d'une réponse à une offre ou d'une candidature spontanée.",
        arabicContent: "موضوع الرسالة (ترشح لوظيفة، طلب تدريب).\nمتى يُكتب: في العنوان لتوضيح هدف الرسالة."
      },
      alternatives: ['Candidature au poste de Manager', 'Demande de stage de fin d\'études']
    },
    { id: 'off_break1', text: '\n\n', isInteractive: false }, 

    { 
      id: 'off_2', 
      text: 'Madame, Monsieur,', 
      isInteractive: true, 
      category: 'standard',
      label: '1️⃣ التحية (Standard)',
      analysis: {
        description: "Salutation professionnelle standard.",
        role: "Entrée en matière respectueuse.",
        usage: "À utiliser si le destinataire exact est inconnu (DRH, Chef de service).",
        arabicContent: "تحية رسمية معيارية للشركات والإدارات.\nمتى تُقال: في بداية رسالة الترشح أو العمل."
      },
      alternatives: ['Monsieur le Directeur des Ressources Humaines,', 'Madame la Directrice,']
    },
    { id: 'off_break2', text: '\n\n', isInteractive: false },

    { 
      id: 'off_3', 
      text: 'Par la présente, je me permets de vous soumettre ma candidature pour ', 
      isInteractive: true, 
      category: 'standard',
      label: '2️⃣ المقدمة (Standard)',
      analysis: {
        description: "Formule d'introduction formelle pour une candidature.",
        role: "Présentation de l'objectif.",
        usage: "Formule classique pour introduire son CV ou sa demande d'emploi.",
        arabicContent: "جملة افتتاحية قوية لتقديم طلب توظيف أو تدريب.\nمتى تُقال: في بداية الفقرة الأولى لربط الرسالة بالسيرة الذاتية."
      },
      alternatives: ['J\'ai l\'honneur de vous proposer ma candidature pour', 'Je souhaite par cette lettre postuler au poste de']
    },

    { 
      id: 'off_4', 
      text: 'un poste au sein de votre entreprise.', 
      isInteractive: true, 
      category: 'variable', 
      label: 'Poste visé (Variable)',
      analysis: {
        description: "Le poste ou l'opportunité recherchée.",
        role: "Cible de la demande.",
        usage: "Soyez précis sur le poste (ex: 'le poste de comptable', 'un stage en marketing').",
        arabicContent: "اسم الوظيفة أو المنصب المطلوب.\nمتى يُكتب: لتحديد الوظيفة التي تتقدم لها بدقة."
      },
      alternatives: ['le poste de Commercial.', 'un stage de 6 mois.']
    },
    { id: 'off_break3', text: '\n\n', isInteractive: false },

    { 
      id: 'off_5', 
      text: 'Actuellement ', 
      isInteractive: true, 
      category: 'standard', 
      label: 'Situation (Standard)',
      analysis: {
        description: "Introduction de la situation actuelle.",
        role: "Contexte.",
        usage: "Sert à présenter votre statut (étudiant, diplômé, en poste).",
        arabicContent: "بداية جملة التعريف بالنفس.\nمتى تُقال: عند شرح مؤهلاتك الحالية."
      }
    },
    { 
      id: 'off_6', 
      text: 'étudiant en Master Gestion,', 
      isInteractive: true, 
      category: 'variable', 
      label: 'Situation (Variable)',
      analysis: {
        description: "Votre statut actuel.",
        role: "Profil.",
        usage: "Indiquez votre diplôme ou votre poste actuel.",
        arabicContent: "وضعك الحالي (طالب، موظف، خريج).\nمتى يُكتب: لتعريف صاحب العمل بخلفيتك."
      }
    },
    { id: 'off_space1', text: ' ', isInteractive: false },
    { 
      id: 'off_7', 
      text: 'je porte un vif intérêt à votre secteur d\'activité.', 
      isInteractive: true, 
      category: 'standard', 
      label: 'Motivation (Standard)',
      analysis: {
        description: "Expression de l'intérêt.",
        role: "Flatterie professionnelle / Motivation.",
        usage: "Montre que vous connaissez ou appréciez l'entreprise.",
        arabicContent: "جملة لإظهار الاهتمام بالمؤسسة.\nمتى تُقال: للربط بين ملفك الشخصي واحتياجات الشركة."
      },
      alternatives: ['votre entreprise représente pour moi une référence.', 'je suis très motivé par vos projets récents.']
    },
    { id: 'off_break4', text: '\n\n', isInteractive: false },

    { 
      id: 'off_8', 
      text: 'Je suis convaincu que mes compétences me permettront de ', 
      isInteractive: true, 
      category: 'standard', 
      label: 'Argumentaire (Standard)',
      analysis: {
        description: "Transition vers les compétences.",
        role: "Assertion de confiance.",
        usage: "Utilisé pour introduire vos points forts.",
        arabicContent: "عبارة ثقة للانتقال إلى المهارات.\nمتى تُقال: قبل سرد ما يمكنك تقديمه للشركة."
      },
      alternatives: ['Mon expérience m\'a permis de', 'Je souhaite mettre à votre profit ma capacité à']
    },
    { 
      id: 'off_9', 
      text: 'contribuer au développement de vos projets.', 
      isInteractive: true, 
      category: 'variable', 
      label: 'Apport (Variable)',
      analysis: {
        description: "Ce que vous apportez.",
        role: "Valeur ajoutée.",
        usage: "Adaptez ceci aux besoins de l'entreprise (ex: 'augmenter vos ventes', 'gérer vos dossiers').",
        arabicContent: "القيمة التي ستضيفها.\nمتى تُكتب: لإقناع المدير بفائدتك."
      }
    },
    { id: 'off_break5', text: '\n\n', isInteractive: false },

    { 
      id: 'off_10', 
      text: 'Je me tiens à votre entière disposition pour un entretien.', 
      isInteractive: true, 
      category: 'standard', 
      label: 'Disponibilité (Standard)',
      analysis: {
        description: "Demande de rendez-vous indirecte.",
        role: "Appel à l'action (Call to action).",
        usage: "Phrase quasi-obligatoire pour solliciter une rencontre.",
        arabicContent: "طلب المقابلة بأسلوب غير مباشر.\nمتى تُقال: قبل الخاتمة لفتح باب التواصل."
      },
      alternatives: ['Je serais ravi de vous rencontrer pour en discuter.', 'Disponible immédiatement, je suis prêt à vous rencontrer.']
    },
    { id: 'off_break6', text: '\n\n', isInteractive: false },

    { 
      id: 'off_11', 
      text: 'Dans l’attente de votre réponse, je vous prie d’agréer, Madame, Monsieur, l’expression de mes salutations distinguées.', 
      isInteractive: true, 
      category: 'standard', 
      label: '3️⃣ الخاتمة (Standard)',
      analysis: {
        description: "Formule de politesse de clôture.",
        role: "Fin formelle.",
        usage: "Utilisez la même formule d'appel (Madame, Monsieur) que celle du début.",
        arabicContent: "خاتمة رسمية جداً.\nمتى تُقال: آخر جملة في الرسالة."
      }
    },
    { id: 'off_break7', text: '\n\n', isInteractive: false },

    { 
      id: 'off_12', 
      text: 'Signature\nNom et Prénom', 
      isInteractive: true, 
      category: 'standard', 
      label: '4️⃣ الإمضاء (Standard)',
      analysis: {
        description: "Signature.",
        role: "Identification.",
        usage: "En bas de page.",
        arabicContent: "التوقيع والاسم.\nمتى يُكتب: في النهاية."
      }
    }
  ]
};

type TemplateType = 'admin' | 'official';

export default function App() {
  const [templateType, setTemplateType] = useState<TemplateType>('admin');
  const [segments, setSegments] = useState<TextSegment[]>(TEMPLATES['admin']);
  const [activeSegmentId, setActiveSegmentId] = useState<string | null>(null);
  
  // Suggestion Panel State
  const [panelLoading, setPanelLoading] = useState<LoadingState>(LoadingState.IDLE);
  const [currentAlternatives, setCurrentAlternatives] = useState<string[]>([]);
  const [currentExplanation, setCurrentExplanation] = useState<string>('');

  // Update segments when template changes
  useEffect(() => {
    setSegments(TEMPLATES[templateType]);
    setActiveSegmentId(null);
    setCurrentAlternatives([]);
    setCurrentExplanation('');
    setPanelLoading(LoadingState.IDLE);
  }, [templateType]);

  const activeSegment = segments.find(s => s.id === activeSegmentId) || null;

  const getFullText = useCallback(() => {
    return segments.map(s => s.text).join(''); 
  }, [segments]);

  const fetchSuggestions = useCallback(async (segment: TextSegment) => {
    setPanelLoading(LoadingState.LOADING);
    setCurrentAlternatives([]); 
    
    // Always use static analysis if available, avoiding AI call
    if (segment.analysis) {
        setCurrentExplanation(segment.analysis.description); 
        if (segment.alternatives) {
            setCurrentAlternatives(segment.alternatives);
        }
        setPanelLoading(LoadingState.SUCCESS);
        return;
    }

    // Only fallback to AI if absolutely no static data is present
    try {
         const fullText = getFullText();
         const result = await getSuggestions(segment.text, fullText);
         setCurrentExplanation(result.explanation);
         setCurrentAlternatives(result.alternatives);
         setPanelLoading(LoadingState.SUCCESS);
    } catch (e) {
        setPanelLoading(LoadingState.ERROR);
    }
  }, [getFullText]);

  useEffect(() => {
    if (activeSegmentId && activeSegment) {
      fetchSuggestions(activeSegment);
    }
  }, [activeSegmentId, activeSegment, fetchSuggestions]);

  const handleSegmentClick = (id: string) => {
    setActiveSegmentId(id);
  };

  const handleClosePanel = () => {
    setActiveSegmentId(null);
  };

  const handleSelectAlternative = (newText: string) => {
    if (!activeSegmentId) return;
    
    setSegments(prev => prev.map(seg => {
      if (seg.id === activeSegmentId) {
        return { ...seg, text: newText };
      }
      return seg;
    }));
  };

  const handleRegenerate = async () => {
      if (activeSegment) {
          setPanelLoading(LoadingState.LOADING);
          try {
            const fullText = getFullText();
            const result = await getSuggestions(activeSegment.text, fullText);
            setCurrentAlternatives(result.alternatives);
            if (!activeSegment.analysis) {
                setCurrentExplanation(result.explanation);
            }
            setPanelLoading(LoadingState.SUCCESS);
          } catch(e) {
              setPanelLoading(LoadingState.ERROR);
          }
      }
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6] flex flex-col font-sans text-gray-900">
      
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-30 px-4 sm:px-8 py-4 flex justify-between items-center shadow-sm flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-red-600 p-2 rounded-lg text-white">
            <PenTool size={20} />
          </div>
          <div>
            <h1 className="font-bold text-lg text-gray-900 leading-tight">Structure de Lettre</h1>
            <p className="text-xs text-gray-500">Rédacteur Interactif</p>
          </div>
        </div>

        {/* Template Selector */}
        <div className="flex items-center bg-gray-100 p-1 rounded-lg border border-gray-200">
            <button 
                onClick={() => setTemplateType('admin')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${templateType === 'admin' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
                <FileText size={16} />
                Administrative
            </button>
            <button 
                onClick={() => setTemplateType('official')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${templateType === 'official' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
                <Briefcase size={16} />
                Officielle
            </button>
        </div>

        <div className="hidden md:flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full border border-red-200 bg-red-50 text-red-700">
                <Layers size={14} />
                <span>Standard</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full border border-teal-200 bg-teal-50 text-teal-700">
                <CheckCircle2 size={14} />
                <span>Variable</span>
            </div>
          <button 
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors shadow-lg shadow-gray-900/10 font-medium text-sm"
            onClick={() => window.print()}
          >
            <Printer size={16} />
            PDF
          </button>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-start p-4 sm:p-8 overflow-y-auto relative">
        
        {/* Instructions Banner */}
        <div className="w-full max-w-3xl mb-6 bg-white border border-gray-200 p-5 rounded-xl flex items-start gap-4 shadow-sm">
            <div className="flex-1 space-y-3">
                <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                    {templateType === 'admin' ? (
                         <><FileText className="text-blue-500" size={20}/> الرسائل الإدارية (Administrative)</>
                    ) : (
                         <><Briefcase className="text-purple-500" size={20}/> الرسائل الرسمية / الوظيفية (Official)</>
                    )}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed" dir="rtl">
                    {templateType === 'admin' 
                        ? "نموذج يستخدم للطلبات الروتينية (شهادات، وثائق، استفسارات). التنسيق بسيط ومباشر."
                        : "نموذج يستخدم للترشح للوظائف، أو مخاطبة المدراء والجهات الرسمية. اللغة أكثر تكلفاً ورسمية."
                    }
                </p>
                <div className="border-t border-gray-100 my-2"></div>
                <div className="flex gap-4">
                    <div className="flex items-center gap-2">
                         <span className="w-2 h-2 rounded-full bg-red-500"></span>
                         <span className="text-xs font-medium text-gray-600">Standard (ثابت)</span>
                    </div>
                    <div className="flex items-center gap-2">
                         <span className="w-2 h-2 rounded-full bg-teal-500"></span>
                         <span className="text-xs font-medium text-gray-600">Variable (متغير)</span>
                    </div>
                </div>
            </div>
        </div>

        {/* The Letter Paper */}
        <div className={`w-full max-w-3xl bg-white shadow-xl min-h-[800px] p-8 sm:p-16 mb-20 rounded-sm relative transition-all duration-300 ease-in-out border-t-4 ${templateType === 'admin' ? 'border-red-600' : 'border-purple-600'}`}>
          
          <div className="font-serif text-lg text-gray-800 leading-[2.2] whitespace-pre-wrap">
            {segments.map((segment) => (
              <LetterSegment
                key={segment.id}
                segment={segment}
                isActive={activeSegmentId === segment.id}
                onClick={handleSegmentClick}
              />
            ))}
          </div>

        </div>

      </main>

      {/* Suggestion Sidebar */}
      <SuggestionPanel
        segment={activeSegment}
        loadingState={panelLoading}
        alternatives={currentAlternatives}
        explanation={currentExplanation}
        onClose={handleClosePanel}
        onSelectAlternative={handleSelectAlternative}
        onRegenerate={handleRegenerate}
      />
    </div>
  );
}