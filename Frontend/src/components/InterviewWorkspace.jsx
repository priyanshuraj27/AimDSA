import React, { useState, useRef } from 'react';
import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from 'react-resizable-panels';
import Editor from '@monaco-editor/react';

import { useNavigate } from 'react-router-dom';
import ExitConfirmationModal from './ExitConfirmationModal';

const InterviewWorkspace = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('description');
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);
  const [code, setCode] = useState(`class Solution:
    def mergeKLists(self, lists: List[Optional[ListNode]]) -> Optional[ListNode]:
        # Use min-heap to merge k sorted lists
        heap = []
        for i, l in enumerate(lists):
            if l:
                heapq.heappush(heap, (l.val, i))
        
        dummy = ListNode(0)
        curr = dummy
        `);
  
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
          <Panel defaultSize={33} minSize={20} className="flex flex-col border-r border-zinc-800 bg-zinc-950/30">
            <div className="flex border-b border-zinc-800 bg-zinc-950/50">
              <button 
                onClick={() => setActiveTab('description')}
                className={`px-4 py-2 text-xs font-bold border-b-2 transition-colors ${activeTab === 'description' ? 'border-[#FBBF24] text-[#FBBF24]' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
              >
                Description
              </button>
            </div>
            
            <div className="flex-grow overflow-y-auto p-6 space-y-6 custom-scrollbar">
              <div>
                <h2 className="text-xl font-bold text-slate-100 mb-4">23. Merge k Sorted Lists</h2>
                
                <div className="text-slate-400 space-y-4 text-sm leading-relaxed">
                  <p>You are given an array of <code>k</code> linked-lists <code>lists</code>, each linked-list is sorted in ascending order.</p>
                  <div className="p-3 bg-zinc-900 rounded-lg border border-zinc-800 italic text-slate-400">
                    Merge all the linked-lists into one sorted linked-list and return it.
                  </div>
                  
                  <h4 className="text-slate-100 font-bold uppercase tracking-wider text-xs mt-6 mb-2">Example 1:</h4>
                  <div className="bg-zinc-900 p-3 rounded-lg border border-zinc-800 font-mono text-xs text-slate-400">
                    <span className="block mb-1"><span className="text-slate-500">Input:</span> lists = [[1,4,5],[1,3,4],[2,6]]</span>
                    <span className="block mb-1"><span className="text-slate-500">Output:</span> [1,1,2,3,4,4,5,6]</span>
                    <span className="block text-slate-500 mt-2">Explanation:</span>
                    <div className="pl-2 mt-1 border-l-2 border-zinc-700">
                      The linked-lists are:
                      [
                        1-&gt;4-&gt;5,
                        1-&gt;3-&gt;4,
                        2-&gt;6
                      ]
                      merging them into one sorted list:
                      1-&gt;1-&gt;2-&gt;3-&gt;4-&gt;4-&gt;5-&gt;6
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Interviewer Section */}
              <div className="border-t border-zinc-800 pt-6 mt-6">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                   <span className="material-icons-outlined text-sm">smart_toy</span>
                   AI Interviewer
                </h4>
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
                          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-slate-200 cursor-pointer transition-colors">
                            <span className="text-[#FBBF24] material-icons-outlined text-sm">code</span>
                            <span>Python3</span>
                            <span className="material-icons-outlined text-xs">expand_more</span>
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
                           defaultLanguage="python"
                           defaultValue={code}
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
