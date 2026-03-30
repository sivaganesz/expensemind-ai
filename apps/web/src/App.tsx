import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { orpc, orpcClient } from './api';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';
import Budgets from './components/Budgets';
import Reports from './components/Reports';
import { Menu, Loader, Mic } from 'lucide-react';

const App = () => {
  const queryClient = useQueryClient();
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [view, setView] = useState<'dashboard' | 'transactions' | 'budgets' | 'reports'>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');

  // Queries
  const getAuthUrl = useQuery(orpc.getAuthUrl.queryOptions({}));
  const getTransactions = useQuery(orpc.getTransactions.queryOptions({}, { enabled: !!token }));
  const getSummary = useQuery(orpc.getSummary.queryOptions({}, { enabled: !!token }));
  const getBudgets = useQuery(orpc.getBudgets.queryOptions({}, { enabled: !!token }));

  // Mutations
  const callbackMutation = useMutation(orpc.callback.mutationOptions());
  const createTransaction = useMutation(orpc.createTransaction.mutationOptions());
  const parseReceipt = useMutation(orpc.parseReceipt.mutationOptions());
  const parseVoice = useMutation(orpc.parseVoice.mutationOptions());
  const upsertBudget = useMutation(orpc.upsertBudget.mutationOptions());

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    if (code) {
      (callbackMutation as any).mutate({ code }, {
        onSuccess: (data: any) => {
          localStorage.setItem('token', data.token);
          setToken(data.token);
          window.history.replaceState({}, document.title, "/");
        }
      });
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: orpc.getTransactions.key({}) });
    queryClient.invalidateQueries({ queryKey: orpc.getSummary.key({}) });
    queryClient.invalidateQueries({ queryKey: orpc.getBudgets.key({}) });
  };

  const handleAddTransaction = async (data: any) => {
    try {
      await (createTransaction as any).mutateAsync(data);
      invalidateAll();
    } catch (err) {
      console.error('Failed to add transaction:', err);
    }
  };

  const handleParseReceipt = async (image: string) => {
    setLoading(true);
    try {
      const parsed = await (parseReceipt as any).mutateAsync({ image });
      setLoading(false);
      return parsed;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const handleVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      alert("Your browser does not support voice recognition. Please use Chrome or Safari.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    setTranscript('');

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
      
      const errorMessages: Record<string, string> = {
        'network': 'Network error: Please check your internet connection and try again.',
        'not-allowed': 'Microphone access denied. Please enable microphone permissions in your browser.',
        'no-speech': 'No speech was detected. Please try again.',
        'audio-capture': 'No microphone was found. Please ensure your microphone is plugged in.',
      };

      if (event.error !== 'no-speech') {
        alert(errorMessages[event.error] || `Voice recognition error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };
    
    let isProcessing = false;

    recognition.onresult = async (event: any) => {
      if (isProcessing) return;

      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }

      setTranscript(final || interim);

      if (final) {
        isProcessing = true;
        setLoading(true);
        setIsListening(false);
        recognition.stop();
        
        try {
          const parsed = await (parseVoice as any).mutateAsync({ text: final });
          await handleAddTransaction(parsed);
          setLoading(false);
        } catch (err: any) {
          setLoading(false);
          console.error('Voice parsing failed:', err);
          alert(`Failed to parse voice: ${err.message}`);
        } finally {
          isProcessing = false;
        }
      }
    };

    recognition.start();
  };

  const handleUpsertBudget = async (data: any) => {
    try {
      await (upsertBudget as any).mutateAsync(data);
      invalidateAll();
    } catch (err) {
      console.error('Failed to set budget:', err);
    }
  };

  const handleGetReceiptUrl = async (fileId: string) => {
    const data = await (orpcClient as any).getReceiptUrl({ fileId });
    return { url: data.url, thumbnail: data.thumbnail };
  };

  if (!token) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-gray-900 px-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-sm w-full text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <span className="text-3xl font-bold text-blue-600">E</span>
          </div>
          <h1 className="text-3xl font-bold mb-2">ExpenseMind AI</h1>
          <p className="text-gray-500 mb-8">Your intelligent personal finance companion.</p>
          <button
            onClick={() => window.location.href = (getAuthUrl.data as any)?.url || '#'}
            className="w-full px-6 py-3 bg-blue-600 text-white rounded-xl shadow-lg hover:bg-blue-700 transition font-semibold"
          >
            Login with Google
          </button>
        </div>
      </div>
    );
  }

  const transactionsData = (getTransactions.data as any) || [];
  const summaryData = (getSummary.data as any) || { totalBalance: 0, totalIncome: 0, totalExpense: 0, categoryBreakdown: [], paymentMethodBreakdown: [], monthlyTrends: [] };
  const budgetsData = (getBudgets.data as any) || [];

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900">
      <Sidebar 
        view={view} 
        setView={setView} 
        onLogout={handleLogout} 
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      <main className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center justify-between p-4 bg-white border-b border-gray-200 lg:hidden">
          <button onClick={() => setSidebarOpen(true)}>
            <Menu size={24} />
          </button>
          <h1 className="text-lg font-bold text-blue-600">ExpenseMind AI</h1>
          <div className="w-6" /> {/* Spacer */}
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            <header className="mb-8 hidden lg:block">
              <h2 className="text-2xl font-bold capitalize">{view}</h2>
              <p className="text-gray-500">Welcome back, tracked your spending today?</p>
            </header>

            {view === 'dashboard' && (
              <Dashboard 
                summary={summaryData} 
                recentTransactions={transactionsData} 
              />
            )}

            {view === 'transactions' && (
              <Transactions 
                transactions={transactionsData}
                onAddTransaction={handleAddTransaction}
                onParseReceipt={handleParseReceipt}
                onParseVoice={handleVoiceInput}
                onGetReceiptUrl={handleGetReceiptUrl}
                loading={loading}
              />
            )}

            {view === 'budgets' && (
              <Budgets 
                budgets={budgetsData}
                transactions={transactionsData}
                onUpsertBudget={handleUpsertBudget}
              />
            )}

            {view === 'reports' && (
              <Reports summary={summaryData} />
            )}

            {loading && (
              <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60] flex items-center justify-center">
                <div className="bg-white p-8 rounded-2xl shadow-xl flex flex-col items-center">
                  <Loader className="animate-spin text-blue-600 mb-4" size={48} />
                  <h3 className="text-xl font-bold">Processing</h3>
                  <p className="text-gray-500 text-center">AI is analyzing your transaction details...</p>
                </div>
              </div>
            )}

            {isListening && (
              <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
                <div className="bg-white p-8 rounded-2xl shadow-xl flex flex-col items-center w-full max-w-md">
                  <div className="relative mb-6">
                    <div className="absolute inset-0 bg-blue-400 rounded-full animate-ping opacity-25"></div>
                    <div className="relative bg-blue-600 p-6 rounded-full text-white">
                      <Mic size={48} />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold italic text-blue-600 mb-4">Listening...</h3>
                  
                  <div className="w-full bg-gray-50 p-4 rounded-xl border border-dashed border-gray-300 min-h-[80px] flex items-center justify-center text-center">
                    <p className={`text-lg font-medium ${transcript ? 'text-gray-900' : 'text-gray-400 italic'}`}>
                      {transcript || "Speak now..."}
                    </p>
                  </div>

                  <p className="text-gray-400 text-xs mt-4 uppercase font-bold tracking-widest">
                    Example: "Spent $50 on groceries"
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
