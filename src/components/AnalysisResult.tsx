import React from 'react';
import { AnalysisResult as AnalysisResultType } from '../services/gemini';
import { TrendingUp, PieChart, Calendar, Briefcase, Sparkles, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

interface Props {
  data: AnalysisResultType;
}

export function AnalysisResult({ data }: Props) {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      <motion.div variants={item} className="glass-card p-6 border-l-4 border-l-brand-primary">
        <h3 className="flex items-center gap-2 text-brand-primary font-bold mb-3 uppercase text-xs tracking-widest">
          <PieChart size={16} /> Budget Summary
        </h3>
        <p className="text-white/80 leading-relaxed">{data.summary}</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div variants={item} className="glass-card p-6">
          <h3 className="flex items-center gap-2 text-brand-secondary font-bold mb-3 uppercase text-xs tracking-widest">
            <TrendingUp size={16} /> Reduction Advice
          </h3>
          <p className="text-white/80 leading-relaxed text-sm">{data.advice}</p>
        </motion.div>

        <motion.div variants={item} className="glass-card p-6">
          <h3 className="flex items-center gap-2 text-brand-primary font-bold mb-3 uppercase text-xs tracking-widest">
            <Calendar size={16} /> 3-Month Plan
          </h3>
          <p className="text-white/80 leading-relaxed text-sm">{data.savingsPlan}</p>
        </motion.div>
      </div>

      <motion.div variants={item} className="glass-card p-6 bg-gradient-to-br from-white/5 to-white/[0.02]">
        <h3 className="flex items-center gap-2 text-brand-secondary font-bold mb-4 uppercase text-xs tracking-widest">
          <Briefcase size={16} /> Side Hustle Ideas
        </h3>
        <div className="space-y-3">
          {data.businessIdeas.map((idea, idx) => (
            <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-white/5 border border-white/5">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-brand-secondary/20 text-brand-secondary flex items-center justify-center text-xs font-bold">
                {idx + 1}
              </span>
              <p className="text-white/90 text-sm">{idea}</p>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div variants={item} className="glass-card p-6 border-2 border-brand-primary/20 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <Sparkles size={80} className="text-brand-primary" />
        </div>
        <h3 className="flex items-center gap-2 text-brand-primary font-bold mb-3 uppercase text-xs tracking-widest">
          <CheckCircle2 size={16} /> AI Recommendation
        </h3>
        <p className="text-white font-medium relative z-10">{data.recommendation}</p>
      </motion.div>
    </motion.div>
  );
}
