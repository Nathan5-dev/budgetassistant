import React from 'react';
import { Wallet, Home, Utensils, Bus, ShoppingBag, MapPin, Wrench } from 'lucide-react';
import { FinancialInput } from '../services/gemini';
import { motion } from 'motion/react';

interface Props {
  onSubmit: (input: FinancialInput) => void;
  isLoading: boolean;
}

export function FinanceForm({ onSubmit, isLoading }: Props) {
  const [formData, setFormData] = React.useState<FinancialInput>({
    income: 0,
    rent: 0,
    food: 0,
    transport: 0,
    other: 0,
    city: '',
    skills: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'city' || name === 'skills' ? value : Number(value)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <motion.form 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      onSubmit={handleSubmit} 
      className="space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputField 
          label="Income (Monthly)" 
          name="income" 
          type="number" 
          icon={<Wallet size={18} />} 
          value={formData.income} 
          onChange={handleChange} 
        />
        <InputField 
          label="Rent" 
          name="rent" 
          type="number" 
          icon={<Home size={18} />} 
          value={formData.rent} 
          onChange={handleChange} 
        />
        <InputField 
          label="Food" 
          name="food" 
          type="number" 
          icon={<Utensils size={18} />} 
          value={formData.food} 
          onChange={handleChange} 
        />
        <InputField 
          label="Transport" 
          name="transport" 
          type="number" 
          icon={<Bus size={18} />} 
          value={formData.transport} 
          onChange={handleChange} 
        />
        <InputField 
          label="Other Expenses" 
          name="other" 
          type="number" 
          icon={<ShoppingBag size={18} />} 
          value={formData.other} 
          onChange={handleChange} 
        />
        <InputField 
          label="City" 
          name="city" 
          type="text" 
          icon={<MapPin size={18} />} 
          value={formData.city} 
          onChange={handleChange} 
          placeholder="e.g. Kinshasa, Goma"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-white/60 flex items-center gap-2">
          <Wrench size={16} /> Skills & Interests
        </label>
        <textarea
          name="skills"
          value={formData.skills}
          onChange={handleChange}
          required
          placeholder="e.g. Coding, Sales, Cooking, Digital Marketing..."
          className="w-full bg-white/5 border border-white/10 rounded-xl p-3 focus:outline-none focus:border-brand-primary h-24 ring-0 text-white placeholder:text-white/20"
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-4 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary text-black font-bold text-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <>
            <motion.div 
              animate={{ rotate: 360 }} 
              transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
              className="w-5 h-5 border-2 border-black border-t-transparent rounded-full"
            />
            Analyzing...
          </>
        ) : (
          'Get AI Coaching'
        )}
      </button>
    </motion.form>
  );
}

function InputField({ label, name, type, icon, value, onChange, placeholder }: any) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-white/60 flex items-center gap-2">
        {icon} {label}
      </label>
      <input
        type={type}
        name={name}
        value={value || ''}
        onChange={onChange}
        required
        placeholder={placeholder}
        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 focus:outline-none focus:border-brand-primary ring-0 text-white placeholder:text-white/20"
      />
    </div>
  );
}
