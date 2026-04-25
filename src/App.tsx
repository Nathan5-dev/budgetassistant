/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, addDoc, serverTimestamp, query, where, getDocs, orderBy } from 'firebase/firestore';
import { auth, signInWithGoogle, db, handleFirestoreError, OperationType } from './lib/firebase';
import { FinanceForm } from './components/FinanceForm';
import { AnalysisResult } from './components/AnalysisResult';
import { analyzeBudget, FinancialInput, AnalysisResult as AnalysisResultType } from './services/gemini';
import { Layout, LogOut, TrendingDown, Info, History, ArrowLeft, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [user, setUser] = React.useState<User | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [analyzing, setAnalyzing] = React.useState(false);
  const [result, setResult] = React.useState<AnalysisResultType | null>(null);
  const [history, setHistory] = React.useState<any[]>([]);
  const [view, setView] = React.useState<'form' | 'history'>('form');

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (userData) => {
      setUser(userData);
      setLoading(false);
      if (userData) {
        fetchHistory(userData.uid);
      }
    });
    return unsubscribe;
  }, []);

  const fetchHistory = async (userId: string) => {
    const path = 'analyses';
    try {
      const q = query(
        collection(db, path),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const docs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setHistory(docs);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  };

  const handleAnalyze = async (input: FinancialInput) => {
    if (!user) return;
    setAnalyzing(true);
    setResult(null);
    const path = 'analyses';
    try {
      const aiResult = await analyzeBudget(input);
      
      // Save to Firestore
      await addDoc(collection(db, path), {
        userId: user.uid,
        input,
        result: aiResult,
        createdAt: serverTimestamp()
      });

      setResult(aiResult);
      fetchHistory(user.uid);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-dark">
        <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4 max-w-xl"
        >
          <div className="inline-block p-4 rounded-3xl bg-brand-primary/10 mb-4">
            <TrendingDown size={48} className="text-brand-primary" />
          </div>
          <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight">
            Stop Thinking,<br/> 
            <span className="gradient-text tracking-tighter">BudgetGrow.</span>
          </h1>
          <p className="text-white/60 text-lg leading-relaxed pt-3">
            Le coach financier intelligent conçu pour la jeunesse entrepreneuriale. 
            Analysez votre budget, découvrez des sources d'épargne et lancez votre side-hustle local.
          </p>
        </motion.div>

        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => signInWithGoogle()}
          className="px-8 py-4 bg-white text-black font-bold rounded-2xl flex items-center gap-3 shadow-2xl shadow-brand-primary/20 hover:bg-neutral-100 transition-colors"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-6 h-6" alt="Google" />
          Commencer avec Google
        </motion.button>

        <div className="pt-12 grid grid-cols-2 md:grid-cols-4 gap-8 opacity-40 grayscale group-hover:grayscale-0 transition-all">
          <div className="flex items-center gap-2 font-display text-sm">
            <Info size={16} /> Gemini AI 1.5
          </div>
          <div className="flex items-center gap-2 font-display text-sm">
            <Layout size={16} /> Dashboard
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-dark text-white selection:bg-brand-primary/30">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-bg-dark/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-display font-bold text-xl">
            <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center text-black">B</div>
            BudgetGrow <span className="text-white/40 font-normal">AI</span>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setView(view === 'form' ? 'history' : 'form')}
              className="text-white/60 hover:text-white transition-colors text-sm font-medium flex items-center gap-2"
            >
              {view === 'form' ? <><History size={16} /> My History</> : <><ArrowLeft size={16} /> Back to Coach</>}
            </button>
            <div className="h-4 w-[1px] bg-white/10" />
            <button 
              onClick={() => auth.signOut()}
              className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/5 transition-colors"
              title="Logout"
            >
              <LogOut size={14} className="text-white/60" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {view === 'form' ? (
            <motion.div 
              key="form-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-12"
            >
              {/* Left Column: Form */}
              <div className="space-y-8">
                <div>
                  <h2 className="text-3xl font-display font-bold mb-2">Build Your Future</h2>
                  <p className="text-white/40">Dites-nous vos revenus et vos rêves, l'IA s'occupe de la stratégie.</p>
                </div>
                <div className="glass-card p-6 md:p-8 bg-white/[0.03]">
                  <FinanceForm onSubmit={handleAnalyze} isLoading={analyzing} />
                </div>
              </div>

              {/* Right Column: Results */}
              <div className="space-y-8">
                {!result && !analyzing && (
                  <div className="h-full flex flex-col items-center justify-center text-center p-12 glass-card border-dashed border-white/10 opacity-50">
                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-6">
                      <Sparkles size={32} className="text-brand-primary/50" />
                    </div>
                    <h3 className="text-xl font-display font-medium mb-2">Waiting for Input</h3>
                    <p className="text-white/40 text-sm max-w-xs mx-auto">
                      Fill out the form on the left to generate your personalized financial growth strategy.
                    </p>
                  </div>
                )}

                {analyzing && (
                  <div className="space-y-6">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="h-32 rounded-2xl bg-white/5 animate-pulse" />
                    ))}
                  </div>
                )}

                {result && <AnalysisResult data={result} />}
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="history-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div>
                <h2 className="text-3xl font-display font-bold mb-2">Previous Strategies</h2>
                <p className="text-white/40">Retrouvez vos analyses passées et suivez votre évolution.</p>
              </div>

              {history.length === 0 ? (
                <div className="glass-card p-12 text-center text-white/40">
                  No analysis found yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {history.map((item) => (
                    <div key={item.id} className="glass-card p-6 space-y-4 hover:border-brand-primary/30 transition-all cursor-pointer group" onClick={() => { setResult(item.result); setView('form'); }}>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">
                          {item.createdAt?.toDate().toLocaleDateString() || 'Recently'}
                        </span>
                        <span className="px-2 py-1 bg-brand-primary/10 text-brand-primary text-[10px] font-bold rounded">
                          {item.input.income} USD
                        </span>
                      </div>
                      <h4 className="font-display font-medium text-lg leading-tight group-hover:text-brand-primary transition-colors">
                        Goal: {item.result.savingsPlan.split('.')[0]}
                      </h4>
                      <p className="text-sm text-white/40 line-clamp-3">
                        {item.result.summary}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="mt-auto py-12 px-4 border-t border-white/5 opacity-40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-sm font-display">© 2026 BudgetGrow AI. Powered by Gemini 1.5 Flash.</div>
          <div className="flex gap-8 text-xs uppercase tracking-widest font-bold">
            <a href="#" className="hover:text-brand-primary transition-colors">Privacy</a>
            <a href="#" className="hover:text-brand-primary transition-colors">Terms</a>
            <a href="#" className="hover:text-brand-primary transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
