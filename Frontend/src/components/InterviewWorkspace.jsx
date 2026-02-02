import React, { useState, useRef, useEffect } from 'react';
import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from 'react-resizable-panels';
import Editor from '@monaco-editor/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { useNavigate, useLocation } from 'react-router-dom';
import ExitConfirmationModal from './ExitConfirmationModal';
import api from '../services/api';

const InterviewWorkspace = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { company, difficulty } = location.state || {};

  /* TTS State */
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speakingRef = useRef(false); 
  const [voiceName, setVoiceName] = useState("");

  // Helper to strip markdown and improve punctuation for speech
  const stripMarkdown = (text) => {
      if (!text) return "";
      let clean = text
        .replace(/[*_`]/g, "") 
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") 
        .replace(/^\s*[-*]\s+/gm, "") 
        .replace(/[#]+/g, "")
        .trim();
      
      // Improve pausing by ensuring sentences end with punctuation
      return clean.replace(/([a-zA-Z0-9])$/, "$1."); 
  };

  const playIntroScript = () => {
      if (isSpeaking) {
          window.speechSynthesis.cancel();
          setIsSpeaking(false);
          speakingRef.current = false;
          return;
      }

      if (!question) return;

      // 1. Better Script Generation with explicit pauses via punctuation
      const problemSentences = stripMarkdown(question.problemStatement || question.description || "")
          .split('.')
          .filter(s => s.trim().length > 10) // Only substantial sentences
          .map(s => s.trim() + ".");

      const constraintSentences = stripMarkdown(question.constraints || "")
          .split('\n')
          .filter(s => s.trim().length > 3)
          .map(s => s.trim().endsWith('.') ? s.trim() : s.trim() + ".");

      const dynamicScript = [
          `Alright. Let’s start with your next problem: ${question.title || "this challenge"}.`,
          "I will read the problem statement first. Please listen carefully.",
          ...(problemSentences.slice(0, 2)), // First 2 sentences only for brevity
          "Now, let me clarify the inputs and outputs.",
          ...(question.inputFormat ? [stripMarkdown(question.inputFormat)] : []),
          ...(question.outputFormat ? [stripMarkdown(question.outputFormat)] : []),
          "Here are a few constraints to keep in mind.",
          ...(constraintSentences.slice(0, 2)), // Top 2 constraints
          "Try to think of an efficient solution using time complexity analysis.",
          "Take a moment to think about your approach. When you are ready, you can start explaining."
      ];

      setIsSpeaking(true);
      speakingRef.current = true;
      let index = 0;

      const speakNext = () => {
          if (!speakingRef.current || index >= dynamicScript.length) {
              setIsSpeaking(false);
              speakingRef.current = false;
              return;
          }

          const text = dynamicScript[index];
          if (!text || text.length < 2) {
              index++;
              speakNext();
              return;
          }

          const utterance = new SpeechSynthesisUtterance(text);
          
          // 2. Optimized Voice Selection
          const voices = window.speechSynthesis.getVoices();
          
          // Priority: Google US > Microsoft Zira > Any English > First available
          const preferredVoice = voices.find(v => v.name === "Google US English") || 
                                 voices.find(v => v.name.includes("Zira")) || 
                                 voices.find(v => v.name.includes("Natural")) ||
                                 voices.find(v => v.lang === 'en-US') || 
                                 voices[0];

          if (preferredVoice) {
              utterance.voice = preferredVoice;
              setVoiceName(preferredVoice.name); // Store to show user potentially (optional)
          }

          // 3. Tuned Props for "Professional" feel
          utterance.rate = 0.95; // Slightly slower than default (1.0) is clearer
          utterance.pitch = 1.0; // Neutral pitch

          utterance.onend = () => {
              index++;
              if (speakingRef.current) {
                  // 4. Natural Inter-sentence pausing
                  setTimeout(speakNext, 600); 
              }
          };

          utterance.onerror = (e) => {
              console.error("Speech error", e);
              setIsSpeaking(false);
              speakingRef.current = false;
          };

          window.speechSynthesis.speak(utterance);
      };

      // Handle voice loading constraints (chrome/safari)
      if (window.speechSynthesis.getVoices().length === 0) {
          window.speechSynthesis.onvoiceschanged = () => {
              window.speechSynthesis.onvoiceschanged = null;
              speakNext();
          };
      } else {
          speakNext();
      }
  };

  // Stop speech on unmount
  useEffect(() => {
      return () => {
          window.speechSynthesis.cancel();
          speakingRef.current = false;
      };
  }, []);


  const [activeTab, setActiveTab] = useState('description');
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);
  
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /* State for language and code */
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState('');

  // Default values until data is loaded
  const defaultCodes = {
      python: `class Solution:\n    def solve(self, input_data):\n        # Write your code here\n        pass`,
      cpp: `class Solution {\npublic:\n    void solve() {\n        // Write your code here\n    }\n};`,
      java: `class Solution {\n    public void solve() {\n        // Write your code here\n    }\n}`
  };
  
  // Fallback demo data in case backend fails
  const fallbackQuestion = {
      questionId: "Demo-101",
      title: "Two Sum (Demo)",
      problemStatement: "Given an array of integers `nums` and an integer `target`, return _indices of the two numbers such that they add up to `target`_.\n\nYou may assume that each input would have **exactly one solution**, and you may not use the *same* element twice.\n\nYou can return the answer in any order.",
      constraints: "- `2 <= nums.length <= 10^4`\n- `-10^9 <= nums[i] <= 10^9`\n- `-10^9 <= target <= 10^9`\n- **Only one valid answer exists.**",
      examples: [
          {
              inputText: "nums = [2,7,11,15], target = 9",
              outputText: "[0,1]",
              explanation: "Because nums[0] + nums[1] == 9, we return [0, 1]."
          },
          {
              inputText: "nums = [3,2,4], target = 6",
              outputText: "[1,2]"
          }
      ],
      defaultCode: {
          python: "class Solution:\n    def twoSum(self, nums: List[int], target: int) -> List[int]:\n        # Write your code here\n        pass",
          cpp: "class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Write your code here\n    }\n};",
          java: "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your code here\n    }\n}"
      }
  };
  
  // Map internal language keys to Monaco language IDs and display names
  const languageOptions = [
      { id: 'python', label: 'Python 3', monacoId: 'python' },
      { id: 'cpp', label: 'C++', monacoId: 'cpp' },
      { id: 'java', label: 'Java', monacoId: 'java' }
  ];
  
  const currentLangConfig = languageOptions.find(l => l.id === language) || languageOptions[0];

  useEffect(() => {
    // Set initial code based on language when no question loaded or fallback
    if (!question) {
        setCode(defaultCodes[language]);
    }
  }, [language]); 

  useEffect(() => {
    const fetchQuestion = async () => {
      try {
        setLoading(true);
        // If we passed a specific question ID, use that. Otherwise use criteria.
        // StartInterview passes company and difficulty.
        const response = await api.fetchQuestionDescription({
             difficulty: difficulty || 'medium',
             targetCompany: company || 'google' 
        });

        if (response.success && response.data) {
           const q = response.data.question;
           setQuestion(q);
           
           // Set code based on fetched defaultCode if available
           if (q.defaultCode && q.defaultCode[language]) {
               setCode(q.defaultCode[language]);
           } else {
               // Fallback if specific language code missing in DB question
               setCode(defaultCodes[language]);
           }

        } else {
           console.warn('Backend failed, using fallback data.');
           setQuestion(fallbackQuestion);
           if (fallbackQuestion.defaultCode && fallbackQuestion.defaultCode[language]) {
               setCode(fallbackQuestion.defaultCode[language]);
           }
        }
      } catch (err) {
        console.error('Error fetching question, using fallback:', err);
        // Use fallback on error
        setQuestion(fallbackQuestion);
        if (fallbackQuestion.defaultCode && fallbackQuestion.defaultCode[language]) {
           setCode(fallbackQuestion.defaultCode[language]);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchQuestion();
  }, [company, difficulty]);


  
  // Handle language change
  const handleLanguageChange = (e) => {
      const newLang = e.target.value;
      setLanguage(newLang);
      
      // Update code editor with the new language's default code from DB or fallback
      if (question && question.defaultCode && question.defaultCode[newLang]) {
          setCode(question.defaultCode[newLang]);
      } else {
          setCode(defaultCodes[newLang]);
      }
  };

  const consolePanelRef = useRef(null);
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);

  const toggleConsole = () => {
    const panel = consolePanelRef.current;
    if (panel) {
      if (isConsoleOpen) {
        panel.collapse();
      } else {
        panel.resize(30); 
      }
      setIsConsoleOpen(!isConsoleOpen);
    }
  };

  const handleExitConfirm = () => {
    setIsExitModalOpen(false);
    navigate('/interview/feedback');
  };

  const handleEditorChange = (value) => {
    setCode(value);
  };

  return (
    <div className="h-screen flex flex-col bg-[#0B0B0B] text-slate-400 overflow-hidden">
      <ExitConfirmationModal 
        isOpen={isExitModalOpen} 
        onClose={() => setIsExitModalOpen(false)}
        onConfirm={handleExitConfirm}
      />
      
      {/* Workspace Header */}
      <header className="h-14 border-b border-zinc-800 bg-zinc-950/50 flex items-center justify-between px-4 z-20 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="material-icons-outlined text-[#FBBF24]">terminal</span>
            <span className="font-bold text-sm tracking-tight text-slate-100">INTERVIEW_WORKSPACE</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsExitModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md hover:bg-zinc-800 text-slate-500 hover:text-slate-200 transition-all group"
          >
            <span className="text-xs font-semibold group-hover:text-slate-200 transition-colors">Exit</span>
            <span className="material-icons-outlined text-sm">logout</span>
          </button>
        </div>
      </header>

      <main className="flex-grow flex overflow-hidden">
        <PanelGroup direction="horizontal">
          {/* Left Panel - Description */}
          <Panel defaultSize={40} minSize={20} className="flex flex-col border-r border-zinc-800 bg-zinc-950/30">
            <div className="flex border-b border-zinc-800 bg-zinc-950/50">
              <button 
                onClick={() => setActiveTab('description')}
                className={`px-4 py-2 text-xs font-bold border-b-2 transition-colors ${activeTab === 'description' ? 'border-[#FBBF24] text-[#FBBF24]' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
              >
                Description
              </button>
            </div>
            
            <div className="flex-grow overflow-y-auto p-6 space-y-6 custom-scrollbar">
              {loading ? (
                 <div className="flex flex-col items-center justify-center h-full text-slate-500">
                    <span className="material-icons-outlined animate-spin text-3xl mb-2">sync</span>
                    <span className="text-sm">Finding the perfect problem for you...</span>
                 </div>
              ) : error ? (
                 <div className="text-rose-500 text-center p-6 border border-rose-500/20 rounded-lg bg-rose-500/10">
                    <p className="font-bold mb-2">Error loading question</p>
                    <p className="text-sm opacity-80">{error}</p>
                    <button 
                      onClick={() => window.location.reload()}
                      className="mt-4 px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded text-sm transition-colors"
                    >
                      Try Again
                    </button>
                 </div>
              ) : question ? (
                  <div>
                    <h2 className="text-xl font-bold text-slate-100 mb-4">{question.questionId}. {question.title}</h2>
                    
                    <div className="text-slate-400 space-y-6 text-sm leading-relaxed">
                      {/* Problem Statement */}
                      <div className="prose prose-invert prose-sm max-w-none">
                         <h3 className="text-slate-200 font-bold text-base mb-2">Problem Statement</h3>
                         <ReactMarkdown remarkPlugins={[remarkGfm]}>
                           {question.problemStatement || question.description}
                         </ReactMarkdown>
                      </div>

                      {/* Input/Output Format */}
                      {(question.inputFormat || question.outputFormat) && (
                          <div className="grid grid-cols-1 gap-4">
                              {question.inputFormat && (
                                  <div>
                                      <h4 className="text-slate-300 font-bold text-sm mb-1">Input Format</h4>
                                      <p>{question.inputFormat}</p>
                                  </div>
                              )}
                              {question.outputFormat && (
                                  <div>
                                      <h4 className="text-slate-300 font-bold text-sm mb-1">Output Format</h4>
                                      <p>{question.outputFormat}</p>
                                  </div>
                              )}
                          </div>
                      )}

                      {/* Examples */}
                      {question.examples && question.examples.length > 0 && (
                        <div>
                           <h4 className="text-slate-200 font-bold text-base mb-3">Examples</h4>
                           <div className="space-y-4">
                           {question.examples.map((example, index) => (
                             <div key={index} className="bg-zinc-900 p-4 rounded-lg border border-zinc-800 font-mono text-xs text-slate-400">
                               <div className="mb-2">
                                   <span className="text-slate-500 font-bold block mb-1">Input:</span> 
                                   <span className="text-slate-300">{example.inputText}</span>
                               </div>
                               <div className="mb-2">
                                   <span className="text-slate-500 font-bold block mb-1">Output:</span> 
                                   <span className="text-slate-300">{example.outputText}</span>
                               </div>
                               {example.explanation && (
                                   <div>
                                       <span className="text-slate-500 font-bold block mb-1">Explanation:</span> 
                                       <span className="text-slate-400">{example.explanation}</span>
                                   </div>
                               )}
                             </div>
                           ))}
                           </div>
                        </div>
                      )}
                      
                      {/* Constraints */}
                       {question.constraints && (
                          <div>
                              <h4 className="text-slate-200 font-bold text-base mb-2">Constraints</h4>
                              <div className="prose prose-invert prose-sm max-w-none text-slate-400">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                    {question.constraints}
                                </ReactMarkdown>
                              </div>
                          </div>
                      )}

                    </div>
                  </div>
              ) : null}

              {/* AI Interviewer Section */}
              <div className="border-t border-zinc-800 pt-6 mt-6">
                <div className="flex items-center justify-between mb-4">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                       <span className="material-icons-outlined text-sm">smart_toy</span>
                       AI Interviewer
                    </h4>
                    <button 
                       onClick={playIntroScript}
                       className={`p-1.5 rounded-md transition-all flex items-center gap-2 ${
                          isSpeaking 
                             ? 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 ring-1 ring-rose-500/20' 
                             : 'bg-[#FBBF24]/10 text-[#FBBF24] hover:bg-[#FBBF24]/20 ring-1 ring-[#FBBF24]/20'
                       }`}
                       title={isSpeaking ? "Stop Speaking" : "Start Briefing"}
                    >
                       <span className="text-[10px] font-bold uppercase tracking-wider">{isSpeaking ? 'Stop' : 'Briefing'}</span>
                       <span className="material-icons-outlined text-lg">
                          {isSpeaking ? 'stop_circle' : 'play_circle'}
                       </span>
                    </button>
                </div>
                <div className="space-y-4">
                   <div className="flex flex-col items-start max-w-[90%]">
                      <div className="bg-zinc-800 rounded-2xl rounded-tl-none px-4 py-3 text-sm text-slate-300 leading-relaxed border border-zinc-700">
                         Think about the time complexity. A priority queue might be helpful here to keep track of the smallest elements. How would you implement that?
                      </div>
                   </div>
                   <div className="flex flex-col items-end w-full">
                      <div className="bg-[#FBBF24]/10 rounded-2xl rounded-tr-none px-4 py-3 text-sm text-[#FBBF24] leading-relaxed border border-[#FBBF24]/20 max-w-[85%]">
                         I'm considering using a Min-Heap. I'll push the first element of each list into it.
                      </div>
                   </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-zinc-800 bg-zinc-900/50">
              <div className="relative">
                <input 
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-4 pr-12 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#FBBF24]/50 text-slate-200 placeholder-slate-600" 
                  placeholder="Ask for a hint..." 
                  type="text"
                />
                <button className="absolute right-2 top-1/2 -translate-y-1/2 text-[#FBBF24] hover:text-[#F59E0B] p-1">
                  <span className="material-icons-outlined text-lg">send</span>
                </button>
              </div>
            </div>
          </Panel>

          <PanelResizeHandle className="w-1 bg-[#0B0B0B] hover:bg-[#FBBF24] transition-colors cursor-col-resize" />

          {/* Center Panel - Editor & Console */}
          <Panel defaultSize={67} minSize={30}>
            {/* Flex container for vertical layout */}
            <div className="flex flex-col h-full bg-[#0B0B0B]">
              {/* Resizable Area: Editor + (Resize Handle + Content) */}
              <div className="flex-grow flex flex-col overflow-hidden">
                 <PanelGroup direction="vertical">
                    <Panel defaultSize={isConsoleOpen ? 70 : 100} minSize={20} className="flex flex-col">
                      <div className="h-10 bg-zinc-900/50 flex items-center justify-between px-4 border-b border-zinc-800">
                        <div className="flex items-center gap-4">
                          {/* Language Selector */}
                          <div className="relative group">
                            <select 
                                value={language}
                                onChange={handleLanguageChange}
                                className="appearance-none bg-transparent text-xs font-semibold text-slate-400 hover:text-slate-200 cursor-pointer transition-colors pl-8 pr-6 focus:outline-none"
                            >
                                {languageOptions.map(opt => (
                                    <option key={opt.id} value={opt.id} className="bg-zinc-900 text-slate-300">
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                            <span className="material-icons-outlined text-[#FBBF24] text-sm absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none">code</span>
                            <span className="material-icons-outlined text-xs absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">expand_more</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                           <button className="p-1.5 hover:bg-zinc-800 rounded text-slate-400 transition-colors" title="Reset Code">
                             <span className="material-icons-outlined text-sm">restart_alt</span>
                           </button>
                           <button className="p-1.5 hover:bg-zinc-800 rounded text-slate-400 transition-colors" title="Formatting">
                             <span className="material-icons-outlined text-sm">format_align_left</span>
                           </button>
                        </div>
                      </div>
                      
                      <div className="flex-grow overflow-hidden relative group">
                         <Editor
                           height="100%"
                           language={currentLangConfig.monacoId}
                           value={code}
                           theme="vs-dark"
                           options={{
                             minimap: { enabled: false },
                             fontSize: 14,
                             lineNumbers: 'on',
                             roundedSelection: false,
                             scrollBeyondLastLine: false,
                             readOnly: false,
                             automaticLayout: true,
                             fontFamily: 'Fira Code, monospace',
                           }}
                           onChange={handleEditorChange}
                         />
                      </div>
                    </Panel>

                    <PanelResizeHandle className={`h-1 bg-[#0B0B0B] hover:bg-[#FBBF24] transition-colors cursor-row-resize ${!isConsoleOpen ? 'hidden' : ''}`} />

                    <Panel 
                      ref={consolePanelRef}
                      collapsible={true}
                      collapsedSize={0}
                      defaultSize={0}
                      minSize={10} 
                      onCollapse={() => setIsConsoleOpen(false)}
                      className={`flex flex-col bg-zinc-900/30 ${!isConsoleOpen ? 'hidden' : ''}`}
                    >
                      <div className="flex-grow bg-[#0B0B0B] overflow-auto p-4 custom-scrollbar">
                         <div className="flex gap-4 text-xs mb-4">
                           <button className="text-[#FBBF24] font-bold border-b border-[#FBBF24] pb-0.5">Case 1</button>
                           <button className="text-slate-500 hover:text-slate-300 transition-colors">Case 2</button>
                           <button className="text-slate-500 hover:text-slate-300 transition-colors">Case 3</button>
                         </div>
                         <div className="space-y-3">
                           <div>
                             <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1.5">Input</label>
                             <div className="bg-zinc-900 p-2.5 rounded-lg border border-zinc-800 text-xs font-mono text-slate-300">
                               lists = [[1,4,5],[1,3,4],[2,6]]
                             </div>
                           </div>
                         </div>
                      </div>
                    </Panel>
                 </PanelGroup>
              </div>

              {/* Console Toolbar - Always Visible at the bottom of the editor area */}
              <div 
                className="h-10 flex items-center justify-between px-4 cursor-pointer hover:bg-zinc-800/50 transition-colors bg-zinc-900/50 border-t border-zinc-800 flex-none" 
                onClick={toggleConsole}
              >
                 <div className="flex items-center gap-2">
                   <span className="material-icons-outlined text-sm text-slate-500 group-hover:text-[#FBBF24]">
                     {isConsoleOpen ? 'keyboard_arrow_down' : 'keyboard_arrow_up'}
                   </span>
                   <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Console</span>
                 </div>
                 <div className="flex gap-4" onClick={(e) => e.stopPropagation()}>
                   <button className="text-xs font-bold text-slate-500 hover:text-slate-300 transition-colors">Testcase</button>
                   <button className="text-xs font-bold text-slate-500 hover:text-slate-300 transition-colors">Run Code</button>
                 </div>
              </div>
            </div>
          </Panel>
        </PanelGroup>
      </main>

      {/* Footer Status Bar - Cleaned Up */}
      <footer className="h-8 border-t border-zinc-800 bg-[#0B0B0B] flex items-center justify-between px-4 text-[10px] text-slate-500 font-medium z-20">
         <div className="flex items-center gap-4">
           <span className="hover:text-slate-300 cursor-pointer transition-colors">Python 3.10.12</span>
         </div>
         <div className="flex items-center gap-4">
           <span className="flex items-center gap-1 hover:text-slate-300 cursor-pointer transition-colors">
              <span className="material-icons-outlined text-xs">keyboard</span> Shortcuts
           </span>
         </div>
      </footer>
    </div>
  );
};

export default InterviewWorkspace;
