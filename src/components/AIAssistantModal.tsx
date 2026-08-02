import React, { useState } from 'react';
import { 
  Sparkles, 
  X, 
  Send, 
  Bot, 
  User, 
  Flame, 
  UtensilsCrossed, 
  HelpCircle 
} from 'lucide-react';

interface AIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectDishToOrder?: (dishName: string) => void;
}

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  suggestedDishes?: string[];
}

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({
  isOpen,
  onClose,
  onSelectDishToOrder
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm-1',
      sender: 'ai',
      text: 'Assalamu Alaikum! I am Zaiqa, your AI Karachi Culinary Host at Kolachi Flame. Tell me how many guests you are bringing, your spice preference, or ask me any questions about our Karachi BBQ & Karahi specialties!',
      suggestedDishes: ['Shinwari Mutton Karahi', 'Reshmi Malai Boti', 'Special Chicken Biryani']
    }
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  // Preference state
  const [partySize, setPartySize] = useState<number>(4);
  const [spicePref, setSpicePref] = useState<string>('Karachi Medium');

  if (!isOpen) return null;

  const quickPrompts = [
    "What should 4 adults order for dinner?",
    "Suggest mild non-spicy dishes for kids",
    "Best Karahi & Naan pairing?",
    "What is the difference between Handi and Karahi?"
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputQuery;
    if (!query.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputQuery('');
    setIsThinking(true);

    try {
      const res = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: query,
          preferences: { guests: partySize, spiceLevel: spicePref }
        })
      });

      const data = await res.json();

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: data.answer || "I highly recommend trying our Shinwari Mutton Karahi in Desi Ghee with hot Garlic Naan!",
        suggestedDishes: data.suggestedDishes || ['Shinwari Mutton Karahi', 'Reshmi Malai Boti']
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      const fallbackMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: `For a group of ${partySize}, I recommend starting with our Shinwari Mutton Karahi (1 kg), 6 pieces of Smoked Behari Kabab, 4 Garlic Naans, and finishing with Karak Doodh Patti Chai!`,
        suggestedDishes: ['Shinwari Mutton Karahi', 'Karachi Smoked Behari Kabab', 'Karak Doodh Patti Chai']
      };
      setMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-zinc-900 border border-amber-500/40 rounded-3xl max-w-2xl w-full h-[85vh] flex flex-col shadow-2xl overflow-hidden relative text-white">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-950 via-zinc-900 to-amber-950 p-4 border-b border-amber-500/30 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg text-zinc-950">
              <Sparkles className="w-6 h-6 animate-pulse text-zinc-950" />
            </div>
            <div>
              <h3 className="text-base font-bold font-serif text-white flex items-center gap-2">
                Zaiqa AI Culinary Assistant
                <span className="text-[10px] bg-amber-500/20 text-amber-300 font-sans font-semibold px-2 py-0.5 rounded-full border border-amber-500/30">Gemini Powered</span>
              </h3>
              <p className="text-[11px] text-zinc-300">Your personal host for meal combos, Karachi spice guides & pairings</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Guest Preference Bar */}
        <div className="bg-zinc-950 px-4 py-2 border-b border-zinc-800 flex items-center justify-between text-xs text-zinc-300">
          <div className="flex items-center gap-3">
            <span>Group Size:</span>
            <select
              value={partySize}
              onChange={(e) => setPartySize(Number(e.target.value))}
              className="bg-zinc-900 border border-zinc-800 text-amber-400 rounded-lg px-2 py-1 text-xs font-bold"
            >
              {[1, 2, 4, 6, 8, 10, 15].map(n => <option key={n} value={n}>{n} Guests</option>)}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span>Spice:</span>
            <select
              value={spicePref}
              onChange={(e) => setSpicePref(e.target.value)}
              className="bg-zinc-900 border border-zinc-800 text-amber-400 rounded-lg px-2 py-1 text-xs font-bold"
            >
              <option value="Mild">Mild</option>
              <option value="Karachi Medium">Medium</option>
              <option value="Karachi Fire">Extra Spicy 🌶️</option>
            </select>
          </div>
        </div>

        {/* Chat Messages Log */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && (
                <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed space-y-2 ${
                msg.sender === 'user'
                  ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white font-medium rounded-br-none'
                  : 'bg-zinc-950 border border-amber-900/30 text-zinc-200 rounded-bl-none shadow-md'
              }`}>
                <p className="whitespace-pre-line">{msg.text}</p>

                {msg.suggestedDishes && msg.suggestedDishes.length > 0 && (
                  <div className="pt-2 border-t border-zinc-800 space-y-1.5">
                    <span className="text-[10px] uppercase font-bold text-amber-400 block">Recommended Dishes:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.suggestedDishes.map((d) => (
                        <button
                          key={d}
                          onClick={() => {
                            if (onSelectDishToOrder) onSelectDishToOrder(d);
                            onClose();
                          }}
                          className="px-2.5 py-1 rounded-lg bg-amber-950/60 hover:bg-amber-900 text-amber-300 border border-amber-500/30 text-[11px] font-semibold transition flex items-center gap-1"
                        >
                          <UtensilsCrossed className="w-3 h-3 text-amber-400" />
                          <span>{d}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {msg.sender === 'user' && (
                <div className="w-8 h-8 rounded-full bg-zinc-800 text-zinc-300 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isThinking && (
            <div className="flex gap-3 items-center text-xs text-amber-400 font-medium animate-pulse">
              <Bot className="w-5 h-5 text-amber-400" />
              <span>Zaiqa AI is crafting custom Karachi recommendations...</span>
            </div>
          )}
        </div>

        {/* Quick Prompts Pills */}
        <div className="px-4 py-2 bg-zinc-950/80 border-t border-zinc-800 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {quickPrompts.map((p) => (
            <button
              key={p}
              onClick={() => handleSendMessage(p)}
              className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-[11px] border border-zinc-800 shrink-0 font-medium transition"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-4 bg-zinc-950 border-t border-amber-900/30">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              placeholder="Ask Zaiqa AI what to order or questions about dishes..."
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              className="flex-1 bg-zinc-900 border border-zinc-800 focus:border-amber-500 rounded-xl px-4 py-3 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isThinking || !inputQuery.trim()}
              className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-bold px-5 py-3 rounded-xl text-xs transition flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Ask AI</span>
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
