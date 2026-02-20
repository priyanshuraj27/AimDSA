import { useState } from 'react';

const TABS = ['All', 'Interview Alerts', 'Plan Updates', 'Social'];

const NOTIFICATIONS = [
  {
    id: 1,
    type: 'interview',
    unread: true,
    urgent: false,
    icon: 'event_available',
    iconBg: 'bg-[#f2cc0d]/20',
    iconColor: 'text-[#f2cc0d]',
    title: 'New Mock Interview Scheduled',
    time: 'Now',
    timeHighlight: true,
    body: "System Design session with Jane Doe (Ex-Google) at 4:00 PM tomorrow. Please review the 'Distributed Systems' module before starting.",
    actions: [
      { label: 'View Details', primary: true },
      { label: 'Reschedule', primary: false },
    ],
    borderAccent: true,
    dot: true,
  },
  {
    id: 2,
    type: 'interview',
    unread: true,
    urgent: true,
    icon: 'schedule',
    iconBg: 'bg-red-500/10',
    iconColor: 'text-red-400',
    title: 'Interview Starting Soon',
    time: '15m ago',
    timeHighlight: false,
    body: "Your mock interview for 'Frontend Engineering' begins in 15 minutes. Ensure your camera and microphone are ready.",
    actions: [{ label: 'Join Room', primary: true, cta: true }],
    borderAccent: true,
    borderOpacity: 60,
    dot: true,
  },
  {
    id: 3,
    type: 'plan',
    unread: false,
    icon: 'description',
    iconBg: 'bg-slate-800',
    iconColor: 'text-slate-400',
    title: 'Plan Updated: LeetCode 75',
    time: '2h ago',
    body: 'Your 30-day grind plan has been updated with 5 new Dynamic Programming problems based on your recent performance metrics.',
    borderAccent: false,
    dot: false,
  },
  {
    id: 4,
    type: 'social',
    unread: false,
    icon: 'thumb_up',
    iconBg: 'bg-slate-800',
    iconColor: 'text-slate-400',
    title: 'Community Recognition',
    time: '5h ago',
    body: "3 people liked your optimal solution to 'Merge K Sorted Lists'. You've earned +15 reputation points.",
    borderAccent: false,
    dot: false,
  },
];

const Notifications = () => {
  const [activeTab, setActiveTab] = useState('All');
  const [markedAllRead, setMarkedAllRead] = useState(false);

  const handleMarkAllRead = () => {
    setMarkedAllRead(true);
  };

  return (
    <div
      className="min-h-screen bg-[#f8f8f5] dark:bg-[#0a0a08] text-slate-900 dark:text-slate-100 font-sans"
      style={{
        backgroundImage: `
          radial-gradient(circle at 50% 50%, rgba(242, 204, 13, 0.03) 0%, transparent 50%),
          linear-gradient(rgba(45, 42, 26, 0.1) 1px, transparent 1px),
          linear-gradient(90deg, rgba(45, 42, 26, 0.1) 1px, transparent 1px)
        `,
        backgroundSize: '100% 100%, 40px 40px, 40px 40px',
      }}
    >
      <main className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-4xl font-bold tracking-tight text-slate-100">Notifications</h2>
            <p className="text-slate-500 mt-2">Stay updated with your interview schedule and preparation progress.</p>
          </div>
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#f2cc0d]/10 border border-[#f2cc0d]/20 text-[#f2cc0d] text-sm font-semibold hover:bg-[#f2cc0d]/20 transition-all uppercase tracking-wider w-fit"
          >
            <span className="material-symbols-outlined text-lg">done_all</span>
            Mark all as read
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="mb-8 border-b border-[#2d2a1a] overflow-x-auto">
          <nav className="flex gap-8 min-w-max">
            {TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`pb-4 text-sm font-medium border-b-2 uppercase tracking-widest transition-colors whitespace-nowrap ${
                  activeTab === tab
                    ? 'border-[#f2cc0d] text-slate-100 font-bold'
                    : 'border-transparent text-slate-500 hover:text-slate-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>

        {/* Notification List */}
        <div className="space-y-4">
          {NOTIFICATIONS.map((n) => (
            <div
              key={n.id}
              className={`rounded-xl p-5 flex gap-5 transition-all duration-200 hover:translate-x-1 ${
                n.unread && !markedAllRead
                  ? 'bg-[#1a1a15]/80 backdrop-blur-xl border border-[#f2cc0d]/10 shadow-[0_0_15px_rgba(242,204,13,0.05)] hover:bg-[#f2cc0d]/5 hover:border-[#f2cc0d]/30'
                  : 'bg-[#1a1a15] border border-[#2d2a1a] opacity-80 hover:opacity-100'
              } ${n.borderAccent ? `border-l-4 ${n.borderOpacity ? 'border-l-[#f2cc0d]/60' : 'border-l-[#f2cc0d]'}` : ''}`}
            >
              <div className="flex-shrink-0">
                <div className={`size-12 rounded-lg flex items-center justify-center ${n.iconBg} ${n.iconColor} ${n.unread && !markedAllRead ? 'shadow-[0_0_10px_rgba(242,204,13,0.1)]' : ''}`}>
                  <span className="material-symbols-outlined">{n.icon}</span>
                </div>
              </div>
              <div className="flex-grow min-w-0">
                <div className="flex justify-between items-start gap-3 mb-1">
                  <h3 className="text-lg font-bold text-slate-100 leading-tight">{n.title}</h3>
                  <span
                    className={`text-xs font-semibold uppercase px-2 py-0.5 rounded flex-shrink-0 ${
                      n.timeHighlight && n.unread && !markedAllRead ? 'text-[#f2cc0d] bg-[#f2cc0d]/10' : 'text-slate-500'
                    }`}
                  >
                    {n.time}
                  </span>
                </div>
                <p className="text-slate-400 text-sm mb-3">{n.body}</p>
                {n.actions && n.actions.length > 0 && (
                  <div className="flex items-center gap-4 flex-wrap">
                    {n.actions.map((a) =>
                      a.cta ? (
                        <button
                          key={a.label}
                          type="button"
                          className="bg-[#f2cc0d] text-[#0a0a08] px-4 py-1.5 rounded text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
                        >
                          {a.label}
                        </button>
                      ) : (
                        <button
                          key={a.label}
                          type="button"
                          className={`text-xs font-bold uppercase tracking-tighter ${
                            a.primary ? 'text-[#f2cc0d] hover:underline' : 'text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          {a.label}
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>
              {n.dot && n.unread && !markedAllRead && (
                <div className="flex-shrink-0 pt-1">
                  <div className="h-2.5 w-2.5 rounded-full bg-[#f2cc0d] shadow-[0_0_8px_#f2cc0d]" />
                </div>
              )}
            </div>
          ))}

          {/* Load More */}
          <div className="pt-8 text-center">
            <button
              type="button"
              className="group inline-flex flex-col items-center gap-2 text-slate-500 hover:text-[#f2cc0d] transition-colors"
            >
              <span className="text-xs font-bold uppercase tracking-widest">Load Older Notifications</span>
              <span className="material-symbols-outlined text-slate-600 group-hover:text-[#f2cc0d] animate-bounce">keyboard_arrow_down</span>
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-12 border-t border-[#2d2a1a] mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-600 text-xs uppercase tracking-[0.2em]">© 2026 AimDSA. All Systems Operational.</p>
        </div>
      </footer>
    </div>
  );
};

export default Notifications;
