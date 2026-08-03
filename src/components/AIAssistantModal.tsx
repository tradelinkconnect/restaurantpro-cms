import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles, X, Send, Bot, User, UtensilsCrossed } from 'lucide-react';
import type { WebsiteSettings } from '../types/websiteSettings';
import type { MenuItem } from '../types';
import { supabase } from '../lib/supabase';

interface AIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectDishToOrder?: (dishName: string) => void;
  settings: WebsiteSettings;
  menuItems?: MenuItem[];
}

interface ChatMessage { id: string; sender: 'ai' | 'user'; text: string; suggestedDishes?: string[]; }

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({ isOpen, onClose, onSelectDishToOrder, settings, menuItems = [] }) => {
  const [liveItems, setLiveItems] = useState<MenuItem[]>(menuItems);
  useEffect(() => {
    if (menuItems.length) { setLiveItems(menuItems); return; }
    void supabase.from("menu_items").select("*, menu_categories(slug)").eq("is_available", true).order("sort_order").then(({data}) => {
      if (!data) return;
      setLiveItems(data.map((item: any) => ({ id:item.id, name:item.name, urduName:item.urdu_name ?? undefined, category:(item.menu_categories?.slug ?? "all"), price:Number(item.discount_price ?? item.price), description:item.description ?? "", image:item.image_url ?? "", spiceLevel:item.spice_level ?? 0, isHalal:item.is_halal !== false, isChefSpecial:item.is_featured, isVegetarian:item.is_vegetarian, isGlutenFree:item.is_gluten_free, portionSize:item.portion_size ?? "", prepTimeMinutes:item.preparation_time_minutes ?? 0, tags:item.tags ?? [] })));
    });
  }, [menuItems]);
  const availableItems = useMemo(() => liveItems.slice(0, 60), [liveItems]);
  const firstSuggestions = availableItems.slice(0, Math.max(1, settings.aiMaxRecommendations)).map(item => item.name);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputQuery, setInputQuery] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [partySize, setPartySize] = useState(4);
  const [spicePref, setSpicePref] = useState('Medium');

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{ id: 'welcome', sender: 'ai', text: settings.aiWelcomeMessage, suggestedDishes: firstSuggestions }]);
    }
  }, [isOpen, messages.length, settings.aiWelcomeMessage, firstSuggestions]);

  if (!isOpen || !settings.aiEnabled) return null;

  const quickPrompts = [
    `What should ${partySize} guests order?`,
    'Suggest mild dishes for children',
    'What are the best value combinations?',
    'Which vegetarian items are available?'
  ];

  async function handleSendMessage(textToSend?: string) {
    const query = (textToSend || inputQuery).trim();
    if (!query || isThinking) return;
    setMessages(prev => [...prev, { id: `user-${Date.now()}`, sender: 'user', text: query }]);
    if (!textToSend) setInputQuery('');
    setIsThinking(true);

    const menuContext = settings.aiUseLiveMenu ? availableItems.map(item => ({
      name: item.name,
      category: item.category,
      price: item.price,
      description: item.description,
      spiceLevel: item.spiceLevel,
      vegetarian: item.isVegetarian,
      tags: item.tags,
    })) : [];

    try {
      const response = await fetch('/api/ai-assistant', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: query,
          preferences: { guests: partySize, spiceLevel: spicePref },
          restaurantContext: {
            restaurantName: settings.restaurantName,
            tagline: settings.tagline,
            description: settings.description,
            address: settings.address,
            openingHours: settings.openingHours,
            currency: settings.currency,
            assistantName: settings.aiAssistantName,
            tone: settings.aiTone,
            maxRecommendations: settings.aiMaxRecommendations,
            useLiveMenu: settings.aiUseLiveMenu,
            fallbackMessage: settings.aiFallbackMessage,
            menuItems: menuContext,
          }
        })
      });
      if (!response.ok) throw new Error('AI request failed');
      const data = await response.json();
      setMessages(prev => [...prev, {
        id: `ai-${Date.now()}`, sender: 'ai',
        text: data.answer || settings.aiFallbackMessage,
        suggestedDishes: Array.isArray(data.suggestedDishes) ? data.suggestedDishes.filter((name: string) => availableItems.some(item => item.name === name)) : firstSuggestions,
      }]);
    } catch {
      setMessages(prev => [...prev, { id: `ai-${Date.now()}`, sender: 'ai', text: settings.aiFallbackMessage, suggestedDishes: firstSuggestions }]);
    } finally { setIsThinking(false); }
  }

  return <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/85 backdrop-blur-md">
    <div className="bg-zinc-900 border border-amber-500/40 rounded-3xl max-w-2xl w-full h-[85vh] flex flex-col shadow-2xl overflow-hidden text-white">
      <div className="p-4 border-b border-zinc-800 flex justify-between items-center" style={{background:`linear-gradient(90deg, ${settings.secondaryColor}, ${settings.primaryColor}33, ${settings.secondaryColor})`}}>
        <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{backgroundColor:settings.primaryColor}}><Sparkles className="w-6 h-6"/></div><div><h3 className="font-bold">{settings.aiAssistantName}</h3><p className="text-[11px] text-zinc-300">Live recommendations from {settings.restaurantName}</p></div></div>
        <button onClick={onClose} className="p-2 rounded-full bg-zinc-800 hover:bg-zinc-700"><X className="w-5 h-5"/></button>
      </div>
      <div className="bg-zinc-950 px-4 py-2 border-b border-zinc-800 flex justify-between text-xs"><label>Guests <select value={partySize} onChange={e=>setPartySize(Number(e.target.value))} className="ml-2 bg-zinc-900 rounded px-2 py-1">{[1,2,4,6,8,10,15].map(n=><option key={n}>{n}</option>)}</select></label><label>Spice <select value={spicePref} onChange={e=>setSpicePref(e.target.value)} className="ml-2 bg-zinc-900 rounded px-2 py-1"><option>Mild</option><option>Medium</option><option>Extra spicy</option></select></label></div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">{messages.map(msg=><div key={msg.id} className={`flex gap-3 ${msg.sender==='user'?'justify-end':'justify-start'}`}>{msg.sender==='ai'&&<Bot className="w-7 h-7 text-amber-400 shrink-0"/>}<div className={`max-w-[85%] rounded-2xl p-4 text-sm ${msg.sender==='user'?'text-white':'bg-zinc-950 border border-zinc-800'}`} style={msg.sender==='user'?{backgroundColor:settings.primaryColor}:undefined}><p className="whitespace-pre-line">{msg.text}</p>{msg.suggestedDishes?.length?<div className="mt-3 pt-3 border-t border-zinc-800 flex flex-wrap gap-2">{msg.suggestedDishes.map(d=><button key={d} onClick={()=>{onSelectDishToOrder?.(d);onClose();}} className="px-2.5 py-1 rounded-lg border text-xs flex items-center gap-1" style={{borderColor:settings.primaryColor,color:settings.accentColor}}><UtensilsCrossed className="w-3 h-3"/>{d}</button>)}</div>:null}</div>{msg.sender==='user'&&<User className="w-7 h-7 text-zinc-400 shrink-0"/>}</div>)}{isThinking&&<p className="text-sm text-amber-400 animate-pulse">{settings.aiAssistantName} is checking the live menu…</p>}</div>
      <div className="px-4 py-2 border-t border-zinc-800 flex gap-2 overflow-x-auto">{quickPrompts.map(p=><button key={p} onClick={()=>void handleSendMessage(p)} className="shrink-0 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs">{p}</button>)}</div>
      <form onSubmit={e=>{e.preventDefault();void handleSendMessage();}} className="p-4 border-t border-zinc-800 flex gap-2"><input value={inputQuery} onChange={e=>setInputQuery(e.target.value)} placeholder={`Ask ${settings.aiAssistantName}…`} className="flex-1 rounded-xl bg-zinc-950 border border-zinc-700 px-4 py-3"/><button disabled={isThinking} className="rounded-xl px-4" style={{backgroundColor:settings.primaryColor}}><Send className="w-5 h-5"/></button></form>
    </div>
  </div>;
};
