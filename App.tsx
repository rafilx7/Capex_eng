
import React, { useState, useEffect, useCallback } from 'react';
import { Project, ViewState, ProjectContext, AppSettings, UserData, SidebarMode } from './types';
import { Home } from './components/Home';
import { Dashboard } from './components/Dashboard';
import { ProjectList } from './components/ProjectList';
import { ProjectForm } from './components/ProjectForm';
import { Settings } from './components/Settings';
import { GanttView } from './components/GanttView';
import { SCurve } from './components/SCurve';
import { Histogram } from './components/Histogram';
import { PlanVsReal } from './components/PlanVsReal';
import { SAPReconciliation } from './components/SAPReconciliation';
import { BPDisbursement } from './components/BPDisbursement';
import { ChangeManagement } from './components/ChangeManagement';
import { ConstructiveStandards } from './components/ConstructiveStandards';
import { RetrofitAnalysis } from './components/RetrofitAnalysis';
import { FileManager } from './components/FileManager';
import { EligibilityMatrix } from './components/EligibilityMatrix';
import { UserProfile } from './components/UserProfile';
import { UserManagement } from './components/UserManagement';
import { ReportingCenter } from './components/ReportingCenter';
import { LessonsLearnedPage } from './components/LessonsLearnedPage';
import { ManualGPS } from './components/ManualGPS';
import { Sidebar } from './components/Sidebar';
import { Login } from './components/Login';
import { db } from './firebase';
import { collection, getDocs, setDoc, doc, getDoc, deleteDoc, writeBatch, increment } from 'firebase/firestore';
import { User, LogOut, UserCircle, WifiOff, ShieldCheck, Menu, X, MousePointer2, Lock, Unlock, UserRound, ShieldAlert, RefreshCw, Copy, Terminal } from 'lucide-react';

const AUTH_KEY = 'coe_capex_auth';
const USER_KEY = 'coe_capex_user';

export const cleanObjectForSerialization = (obj: any, seen = new WeakSet()): any => {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj !== 'object') return obj;
  if (typeof obj.toDate === 'function') return obj.toDate().getTime();
  if (obj instanceof Date) return obj.getTime();
  if (seen.has(obj)) return "[Circular]";
  if (Array.isArray(obj)) {
    const newArr: any[] = [];
    seen.add(obj);
    for (const item of obj) {
      newArr.push(cleanObjectForSerialization(item, seen));
    }
    return newArr;
  }
  const proto = Object.getPrototypeOf(obj);
  if (proto !== null && proto !== Object.prototype) return String(obj);
  const cleaned: any = {};
  seen.add(obj);
  for (const [key, value] of Object.entries(obj)) {
    if (key.startsWith('_') || typeof value === 'function') continue;
    if (value === undefined) cleaned[key] = null;
    else cleaned[key] = cleanObjectForSerialization(value, seen);
  }
  return cleaned;
};

const INITIAL_SETTINGS: AppSettings = {
  slaScopeDays: 60,
  slaProcurementDays: 90,
  slaAcceptanceDays: 30,
  percUpfront: 20,
  percExecution: 60,
  percRetention: 20,
  attachmentClassifications: ['Projeto', 'Manual', 'ART', 'Financeiro', 'Legal', 'Escopo'],
  units: ["AJU - ARACAJU", "ALA - ALAGOINHAS", "ARA - ARAGUAÍNA", "ARD - ARRUDA", "ARI - ARAPIRACA", "ARV - ARCOVERDE", "BAG - BARRA DO GARÇAS", "BAL - BALSAS", "BAR - BARREIRAS", "BCB - BACABAL", "BCO - BARRA DO CORDA", "BLM - BELÉM", "BVB - BOA VISTA", "CAC - CÁCERES", "CAF - CAF - MACEIÓ", "CAS - CAF - SUAPE", "CCL - CACOAL", "CPG - CAMPINA GRANDE", "CPR - COMPRA", "CRN - CURRAIS NOVOS", "CRR - CARUARU", "CRT - CRATO", "CTH - CASTANHAL", "CVL - CASCAVEL", "FLR - FLORIANO", "FOR - FORTALEZA", "FSA - FEIRA DE SANTANA", "GAR - GARANHUNS", "ILH - ILHÉUS", "IMP - IMPERATRIZ", "IPU - IPU", "ITA - ITABAIANA", "IZA - BENEVIDES", "JGS - JABOATÃO", "JIP - JI-PARANÁ", "JPA - JOÃO PESSOA", "JUZ - JUAZEIRO", "LIM - LIMOEIRO", "LRV - LUCAS DO RIO VERDE", "MAD - MANAUS", "MAN - MANAUS", "MAO - MANAUS", "MCD - CD MACEIO", "MCZ - MACEIÓ", "MRB - MARABÁ", "MSR - MOSSORÓ", "NAT - NATAL", "NUF - NUNES FREIRE", "OCZ - OUTEIRO DA CRUZ", "PAF - PAULO AFONSO", "PAN - PARINTINS", "PAR - PARINTINS", "PAT - PATOS", "PCS - PICOS", "PED - PEDREIRA", "PFR - PAU DOS FERROS", "PIR - PIRIPIRI", "PLM - PALMARES", "PTL - PETROLINA", "PTS - PORTO SEGURO", "PVH - PORTO VELHO", "RBC - RIO BRANCO", "RET - RETIRO", "RIP - RIBEIRA DO POMBAL", "ROD - RONDONÓPOLIS", "SAN - SANTANA", "SEA - SEABRA", "SIN - SINOP", "SJM - SÃO JOSÉ MIPIBU", "SLZ - SÃO LUIS", "SNT - SANTARÉM", "SRN - SÃO RAIMUNDO NONATO", "SSA - SALVADOR", "SUA - SUAPE", "TBB - TIMBAÚBA", "TGS - TANGARÁ DA SERRA", "THE - TERESINA", "TIM - TIMON", "TUC - TUCURUI", "VAG - VARZEA GRANDE", "VDC - VITÓRIA DA CONQUISTA", "VID - FONTE DE VIDA", "VIL - VILHENA"]
};

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('home');
  const [context, setContext] = useState<ProjectContext>('BP');
  const [projects, setProjects] = useState<Project[]>([]);
  const [allUsers, setAllUsers] = useState<UserData[]>([]);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [settings, setSettings] = useState<AppSettings>(INITIAL_SETTINGS);
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [sidebarMode, setSidebarMode] = useState<SidebarMode>('fixed-open');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  // Carrega apenas o básico antes do login
  const loadInitialSettings = useCallback(async () => {
    try {
      const settingsSnap = await getDoc(doc(db, 'config', 'appSettings'));
      if (settingsSnap.exists()) {
        setSettings({ ...INITIAL_SETTINGS, ...settingsSnap.data() as AppSettings });
      }
    } catch (e: any) {
      console.warn("Could not load initial settings, using defaults.", e);
      if (e.code === 'permission-denied') {
        // Se as regras de teste do Firebase expiraram, mostramos o erro
        setPermissionError("O banco de dados do Firestore está inacessível. Verifique se as regras de segurança permitiram acesso de leitura inicial.");
      }
    }
  }, []);

  const fetchPrivateData = useCallback(async () => {
    setIsLoading(true);
    setPermissionError(null);
    try {
      // Fetch projects
      const projectsSnapshot = await getDocs(collection(db, 'projects'));
      const projectsList = projectsSnapshot.docs.map(doc => cleanObjectForSerialization({ ...doc.data(), id: doc.id }) as Project);
      setProjects(projectsList);

      // Fetch users
      const usersSnapshot = await getDocs(collection(db, 'users'));
      setAllUsers(usersSnapshot.docs.map(d => cleanObjectForSerialization({ ...d.data(), id: d.id }) as UserData));
    } catch (error: any) {
      console.error("Firestore Private Data Error:", error);
      if (error.code === 'permission-denied') {
        setPermissionError("Permissões insuficientes para carregar dados do portfólio. Garanta que as regras do Firebase permitem leitura da coleção 'projects' e 'users'.");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      await loadInitialSettings();
      
      const storedUser = localStorage.getItem(USER_KEY);
      if (localStorage.getItem(AUTH_KEY) === 'true' && storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setIsLoggedIn(true);
        await fetchPrivateData();
      } else {
        setIsLoading(false);
      }
    };
    init();
  }, [loadInitialSettings, fetchPrivateData]);

  // Telemetria
  useEffect(() => {
    if (!isLoggedIn || !user?.username) return;
    const interval = setInterval(async () => {
      try {
        await setDoc(doc(db, 'users', user.username.toLowerCase()), {
          totalTimeMinutes: increment(1)
        }, { merge: true });
      } catch (e) {}
    }, 60000);
    return () => clearInterval(interval);
  }, [isLoggedIn, user]);

  const handleLogin = async (userData: UserData) => {
    const cleanUser = cleanObjectForSerialization(userData);
    setUser(cleanUser);
    setIsLoggedIn(true);
    localStorage.setItem(AUTH_KEY, 'true');
    localStorage.setItem(USER_KEY, JSON.stringify(cleanUser));
    
    if (userData.username) {
      try {
        await setDoc(doc(db, 'users', userData.username.toLowerCase()), {
          accessCount: increment(1),
          lastLogin: Date.now(),
          name: userData.name, 
          unit: userData.unit,
          regional: userData.regional,
          approved: userData.approved
        }, { merge: true });
      } catch (e) {
          console.warn("Telemetria não registrada devido a permissões de escrita.");
      }
    }
    await fetchPrivateData();
    setView('home');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem(AUTH_KEY);
    localStorage.removeItem(USER_KEY);
    setProjects([]);
    setAllUsers([]);
    setView('home');
  };

  const handleSaveProject = async (project: Project) => {
    const cleaned = cleanObjectForSerialization(project);
    try { 
      await setDoc(doc(db, 'projects', cleaned.id), cleaned); 
      setProjects(prev => {
        const idx = prev.findIndex(p => p.id === cleaned.id);
        if (idx > -1) {
          const next = [...prev];
          next[idx] = cleaned;
          return next;
        }
        return [...prev, cleaned];
      });
      setEditingProject(null);
      setView('list');
    } catch (e: any) {
       console.error(e);
       alert(`Erro ao salvar: ${e.code === 'permission-denied' ? 'Permissão negada no banco de dados. Verifique as regras de segurança.' : 'Falha na conexão.'}`);
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!user?.isAdmin) return;
    if (!confirm("Confirmar exclusão definitiva?")) return;
    try {
      await deleteDoc(doc(db, 'projects', projectId));
      setProjects(prev => prev.filter(p => p.id !== projectId));
    } catch (e) {
      alert("Erro ao excluir. Verifique permissões.");
    }
  };

  const handleClearProjects = async () => {
    if (!user?.isAdmin) return;
    try {
      const batch = writeBatch(db);
      projects.forEach(p => batch.delete(doc(db, 'projects', p.id)));
      await batch.commit();
      setProjects([]);
    } catch (e) {
      alert("Erro ao limpar base. Verifique permissões.");
    }
  };

  const handleResetProjects = async (seed: Project[]) => {
    if (!user?.isAdmin) return;
    await handleClearProjects();
    try {
      const batch = writeBatch(db);
      seed.forEach(p => batch.set(doc(db, 'projects', p.id), p));
      await batch.commit();
      setProjects(seed);
    } catch (e) {
      alert("Erro ao restaurar base. Verifique permissões.");
    }
  };

  const securityRulesSnippet = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}`;

  if (isLoading) return <div className="h-screen w-full flex flex-col items-center justify-center bg-gray-50"><div className="w-16 h-16 border-4 border-brand-600 border-t-transparent rounded-full animate-spin"></div><p className="mt-4 font-black text-gray-400 uppercase tracking-widest text-[10px]">Sincronizando GPS...</p></div>;

  if (permissionError) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gray-950 p-6">
        <div className="max-w-xl w-full bg-white/5 border border-red-500/30 rounded-[2.5rem] p-10 text-center space-y-6">
          <div className="bg-red-500/20 p-6 rounded-full w-24 h-24 flex items-center justify-center mx-auto text-red-500"><ShieldAlert size={48} /></div>
          <h2 className="text-xl font-black text-white uppercase tracking-tighter">Sistema Travado: Erro de Permissão</h2>
          <p className="text-gray-400 text-sm leading-relaxed">{permissionError}</p>
          
          <div className="bg-black/40 p-6 rounded-2xl text-left border border-white/10 space-y-4">
             <div className="flex items-center gap-2 text-brand-500 text-[10px] font-black uppercase tracking-widest">
                <Terminal size={14} /> Solução para Desenvolvedor
             </div>
             <p className="text-[11px] text-gray-500">Copie as regras abaixo e cole no menu <strong>Firestore Database > Rules</strong> no seu console do Firebase para liberar o acesso:</p>
             <pre className="text-[10px] font-mono text-green-500 bg-black p-4 rounded-xl overflow-x-auto select-all">
                {securityRulesSnippet}
             </pre>
             <button 
                onClick={() => { navigator.clipboard.writeText(securityRulesSnippet); alert("Regras copiadas!"); }}
                className="w-full flex items-center justify-center gap-2 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-bold text-white transition-all"
             >
                <Copy size={12} /> Copiar Regras de Segurança
             </button>
          </div>

          <button onClick={() => window.location.reload()} className="w-full bg-brand-600 hover:bg-brand-700 text-white font-black py-4 rounded-2xl transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-xs shadow-xl shadow-brand-900/40">
            <RefreshCw size={18}/> Recarregar Sistema
          </button>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) return <Login onLogin={handleLogin} settings={settings} />;

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans text-gray-900 overflow-hidden relative">
      <Sidebar 
        currentView={view} 
        currentContext={context} 
        onNavigate={(v, c) => { setView(v); if(c) setContext(c); setIsMobileMenuOpen(false); }} 
        mode={sidebarMode} 
        isMobileOpen={isMobileMenuOpen} 
        onMobileClose={() => setIsMobileMenuOpen(false)} 
        user={user!} 
      />
      
      <div className="flex-1 flex flex-col h-screen overflow-hidden transition-all duration-300">
        <header className="bg-white border-b border-gray-100 h-16 flex-shrink-0 z-50 shadow-sm px-8 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="md:hidden p-2 hover:bg-gray-100 rounded-xl transition-all"><Menu size={20} /></button>
              <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest truncate">{view.replace('_', ' ')} <span className="text-brand-600">/ {context}</span></h2>
            </div>
            
            <div className="flex items-center gap-3 relative group">
               <div className="text-right hidden sm:block">
                  <p className="text-[10px] font-black text-gray-900">{user?.name}</p>
                  <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{user?.unit}</p>
               </div>
               <div className="w-10 h-10 bg-gray-900 rounded-2xl flex items-center justify-center text-white shadow-lg cursor-pointer transition-all hover:scale-105">
                  <User size={18}/>
               </div>

               <div className="absolute right-0 top-full pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[100] w-56">
                  <div className="bg-white border border-gray-100 rounded-[1.5rem] shadow-2xl overflow-hidden py-1">
                     <button 
                       onClick={() => setView('profile')}
                       className="w-full flex items-center gap-3 px-5 py-3 text-[11px] font-black uppercase tracking-widest text-gray-600 hover:bg-gray-50 hover:text-brand-600 transition-all text-left"
                     >
                        <UserCircle size={16} /> Meu Perfil
                     </button>
                     <div className="h-px bg-gray-50 mx-4"></div>
                     <button 
                       onClick={handleLogout}
                       className="w-full flex items-center gap-3 px-5 py-3 text-[11px] font-black uppercase tracking-widest text-red-600 hover:bg-red-50 transition-all text-left"
                     >
                        <LogOut size={16} /> Sair do Sistema
                     </button>
                  </div>
               </div>
            </div>
        </header>

        <main className="flex-1 p-8 overflow-y-auto bg-gray-50/50">
          <div className="max-w-[1400px] mx-auto">
            {view === 'home' && <Home projects={projects} onNavigate={(v,c) => {setView(v); if(c) setContext(c);}} />}
            {view === 'dashboard' && <Dashboard projects={projects.filter(p => p.context === context)} context={context} settings={settings} />}
            {view === 'list' && (
              <ProjectList 
                projects={projects.filter(p => p.context === context)} 
                user={user!} 
                onEdit={(p) => { setEditingProject(p); setView('new'); }}
                onStatusChange={handleSaveProject}
                onSaveProject={handleSaveProject}
                onDeleteProject={handleDeleteProject}
                settings={settings}
                onImport={() => {}}
              />
            )}
            {view === 'new' && (
              <ProjectForm 
                onSave={handleSaveProject} 
                onCancel={() => { setEditingProject(null); setView('list'); }} 
                initialProject={editingProject} 
                settings={settings} 
                targetContext={context} 
                existingProjects={projects} 
                user={user!} 
              />
            )}
            {view === 'settings' && user?.isAdmin && (
              <Settings 
                settings={settings} 
                onSave={async (s) => { 
                  try {
                    await setDoc(doc(db, 'config', 'appSettings'), s);
                    setSettings(s);
                    alert("Parâmetros salvos com sucesso.");
                  } catch(e) {
                    alert("Erro ao salvar parâmetros. Verifique permissões.");
                  }
                }}
                onResetProjects={handleResetProjects}
                onClearProjects={handleClearProjects}
              />
            )}
            {view === 'gantt' && <GanttView projects={projects.filter(p => p.context === context)} settings={settings} />}
            {view === 'scurve' && <SCurve projects={projects.filter(p => p.context === context)} settings={settings} />}
            {view === 'histogram' && <Histogram projects={projects.filter(p => p.context === context)} settings={settings} />}
            {view === 'retrofit_analysis' && <RetrofitAnalysis projects={projects} settings={settings} />}
            {view === 'disbursement_bp' && <BPDisbursement projects={projects.filter(p => p.context === context)} settings={settings} />}
            {view === 'comparison' && <PlanVsReal projects={projects.filter(p => p.context === context)} settings={settings} />}
            {view === 'sap_reconciliation' && <SAPReconciliation projects={projects} settings={settings} />}
            {view === 'change_management' && <ChangeManagement projects={projects} settings={settings} />}
            {view === 'constructive_standards' && <ConstructiveStandards />}
            {view === 'file_manager' && <FileManager projects={projects} />}
            {view === 'eligibility_matrix' && <EligibilityMatrix projects={projects} onSave={(pk) => {}} />}
            {view === 'profile' && <UserProfile user={user!} settings={settings} onSave={(u) => setUser(u)} />}
            {view === 'user_management' && <UserManagement settings={settings} />}
            {view === 'report_center' && <ReportingCenter projects={projects} settings={settings} />}
            {view === 'lessons_learned' && <LessonsLearnedPage projects={projects} />}
            {view === 'manual_gps' && <ManualGPS />}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
