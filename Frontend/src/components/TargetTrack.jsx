import React from 'react';
import { useNavigate } from 'react-router-dom';

const TargetTrack = () => {
    const navigate = useNavigate();

    return (
        <div className="flex flex-col lg:flex-row min-h-screen bg-[#F9FAFB] dark:bg-[#0A0A0A] text-gray-900 dark:text-white font-sans">
            {/* Left Section */}
            <div className="w-full lg:w-1/2 flex flex-col justify-between p-8 lg:p-20 bg-[#F9FAFB] dark:bg-[#0A0A0A] border-b lg:border-b-0 lg:border-r border-gray-200 dark:border-white/10">
                <div className="flex items-center space-x-3">
                    <button onClick={() => navigate('/')} className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
                         <div className="bg-gray-900 dark:bg-white p-1">
                            <span className="material-icons-outlined text-white dark:text-black text-xl">layers</span>
                        </div>
                        <span className="font-bold tracking-widest text-lg">AIMDSA</span>
                    </button>
                </div>

                <div className="max-w-md py-20 lg:py-0">
                    <h1 className="text-5xl lg:text-7xl font-light tracking-tight leading-tight">
                        Target<span className="font-bold">Track</span>
                    </h1>
                    <p className="mt-6 text-xl text-gray-500 dark:text-[#4B5563] font-medium">
                        Goal-Driven Interview Preparation
                    </p>

                    <div className="mt-12 space-y-8">
                        <div className="flex items-start space-x-4">
                            <span className="material-icons-outlined text-gray-400 dark:text-[#4B5563] mt-1">verified</span>
                            <div>
                                <h3 className="font-semibold text-gray-900 dark:text-white">Curated Paths</h3>
                                <p className="text-gray-500 dark:text-[#4B5563] text-sm">Follow industry-standard roadmaps designed by elite engineering leads.</p>
                            </div>
                        </div>
                        <div className="flex items-start space-x-4">
                            <span className="material-icons-outlined text-gray-400 dark:text-[#4B5563] mt-1">insights</span>
                            <div>
                                <h3 className="font-semibold text-gray-900 dark:text-white">Skill Analysis</h3>
                                <p className="text-gray-500 dark:text-[#4B5563] text-sm">Visualize your technical gaps and bridge them with targeted practice.</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between text-[10px] tracking-widest text-gray-400 dark:text-[#4B5563] font-bold uppercase">
                    <div className="space-x-6">
                        <a href="/privacy" className="hover:text-black dark:hover:text-white transition-colors">Privacy</a>
                        <a href="/terms" className="hover:text-black dark:hover:text-white transition-colors">Terms</a>
                        <a href="/help" className="hover:text-black dark:hover:text-white transition-colors">Help</a>
                    </div>
                    <div className="hidden sm:block">
                        © AIMDSA 2026
                    </div>
                </div>
            </div>

            {/* Right Section */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-8 lg:p-20 bg-[#F9FAFB] dark:bg-[#0A0A0A]">
                <div className="w-full max-w-lg space-y-6">
                    {/* Target Builder Card */}
                    <div className="group relative flex flex-col border border-white/10 p-8 bg-white dark:bg-transparent hover:border-white/30 transition-all duration-300">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h2 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">Target Builder</h2>
                                <p className="text-gray-500 dark:text-[#4B5563] text-sm mt-1 uppercase tracking-widest font-bold">Custom Blueprint</p>
                            </div>
                            <span className="material-icons-outlined text-gray-400 dark:text-[#4B5563] text-3xl">architecture</span>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-10 leading-relaxed">
                            Design a bespoke preparation plan by selecting specific modules, technologies, and depth levels. Perfect for focused revision on specific company stacks.
                        </p>
                        <button className="w-full bg-black dark:bg-white text-white dark:text-black font-bold py-4 text-xs tracking-[0.2em] hover:opacity-90 transition-all uppercase">
                            Start Building
                        </button>
                    </div>

                    {/* Smart Track Card */}
                    <div className="group relative flex flex-col border border-white/10 p-8 bg-white dark:bg-transparent hover:border-white/30 transition-all duration-300">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h2 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">Smart Track</h2>
                                <p className="text-gray-500 dark:text-[#4B5563] text-sm mt-1 uppercase tracking-widest font-bold">AI Optimized</p>
                            </div>
                            <span className="material-icons-outlined text-gray-400 dark:text-[#4B5563] text-3xl">bolt</span>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-10 leading-relaxed">
                            An automated path that adapts to your performance. Our algorithms prioritize questions that challenge your weak points for maximum efficiency.
                        </p>
                        <button className="w-full bg-black dark:bg-white text-white dark:text-black font-bold py-4 text-xs tracking-[0.2em] hover:opacity-90 transition-all uppercase">
                            Launch Smart Plan
                        </button>
                    </div>

                    <div className="pt-8 border-t border-gray-100 dark:border-white/5 flex flex-col items-center">
                        <p className="text-gray-500 dark:text-[#4B5563] text-xs text-center mb-6">
                            Need help deciding? <a href="#" className="text-black dark:text-white underline underline-offset-4 font-semibold">View Comparison</a>
                        </p>
                        <div className="flex items-center space-x-4 w-full opacity-60">
                            <div className="h-[1px] bg-gray-200 dark:bg-white/10 flex-grow"></div>
                            <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-gray-400">Dashboard</span>
                            <div className="h-[1px] bg-gray-200 dark:bg-white/10 flex-grow"></div>
                        </div>
                        <button 
                            onClick={() => navigate('/')}
                            className="mt-8 text-gray-500 dark:text-[#4B5563] hover:text-black dark:hover:text-white flex items-center space-x-2 transition-colors text-xs font-bold tracking-widest uppercase"
                        >
                            <span className="material-icons-outlined text-sm">arrow_back</span>
                            <span>Return to Main</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TargetTrack;
