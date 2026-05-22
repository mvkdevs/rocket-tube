'use client';

export default function DashboardPage() {
  return (
    <div className="p-6 flex-1 space-y-6">
      {/* Welcome Header */}
      <div className="flex items-end justify-between">
        <div>
          <h2 className="font-heading text-3xl text-[#F1F5F9]">Performance Hub</h2>
          <p className="text-[#CBD5E1]">Welcome back, Captain. Your automation cycles are running at peak efficiency.</p>
        </div>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 rounded bg-[#262a35] border border-[#2D3748] text-sm font-medium hover:bg-[#313540] transition-colors">Last 7 Days</button>
          <button className="px-3 py-1.5 rounded bg-[#171b26] border border-[#2D3748] text-sm text-[#CBD5E1] hover:text-[#dfe2f1] transition-colors">Export Report</button>
        </div>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Main Analytics Card */}
        <div className="col-span-8 bg-[#1A1F2E]/70 backdrop-blur-sm rounded-xl p-6 relative overflow-hidden border border-[#2D3748]/50">
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <span className="material-symbols-outlined text-[120px]">insights</span>
          </div>
          <div className="flex justify-between items-start mb-8">
            <div>
              <h3 className="font-heading text-2xl text-[#ffb3b6]">Channel Growth</h3>
              <p className="text-sm text-[#CBD5E1]">Aggregated views across all connected channels</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-[#22C55E]">+24.8%</span>
              <p className="text-[10px] font-mono text-[#CBD5E1]">VS PREVIOUS PERIOD</p>
            </div>
          </div>
          {/* Chart */}
          <div className="h-64 flex items-end gap-2 px-2 border-b border-[#2D3748]/50 pb-2">
            <div className="flex-1 bg-[#ffb3b6]/20 hover:bg-[#ffb3b6]/40 transition-all rounded-t" style={{ height: '40%' }} />
            <div className="flex-1 bg-[#ffb3b6]/20 hover:bg-[#ffb3b6]/40 transition-all rounded-t" style={{ height: '55%' }} />
            <div className="flex-1 bg-[#ffb3b6]/20 hover:bg-[#ffb3b6]/40 transition-all rounded-t" style={{ height: '45%' }} />
            <div className="flex-1 bg-[#ffb3b6]/20 hover:bg-[#ffb3b6]/40 transition-all rounded-t" style={{ height: '75%' }} />
            <div className="flex-1 bg-[#ffb3b6]/20 hover:bg-[#ffb3b6]/40 transition-all rounded-t" style={{ height: '60%' }} />
            <div className="flex-1 bg-[#ffb3b6]/40 rounded-t relative" style={{ height: '85%' }}>
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[#313540] px-2 py-1 rounded text-[10px] font-mono whitespace-nowrap border border-[#ffb3b6]/30">1.2M VIEWS</div>
            </div>
            <div className="flex-1 bg-[#ffb3b6]/20 hover:bg-[#ffb3b6]/40 transition-all rounded-t" style={{ height: '65%' }} />
            <div className="flex-1 bg-[#ffb3b6]/20 hover:bg-[#ffb3b6]/40 transition-all rounded-t" style={{ height: '50%' }} />
            <div className="flex-1 bg-[#ffb3b6]/20 hover:bg-[#ffb3b6]/40 transition-all rounded-t" style={{ height: '70%' }} />
            <div className="flex-1 bg-[#ffb3b6]/20 hover:bg-[#ffb3b6]/40 transition-all rounded-t" style={{ height: '40%' }} />
          </div>
          <div className="flex justify-between mt-4 text-[10px] font-mono text-[#CBD5E1] uppercase">
            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
          </div>
        </div>

        {/* API Status */}
        <div className="col-span-4 bg-[#1A1F2E]/70 backdrop-blur-sm rounded-xl p-6 flex flex-col border border-[#2D3748]/50">
          <h3 className="font-heading text-2xl text-[#ffb690] mb-1">API Engine</h3>
          <p className="text-sm text-[#CBD5E1] mb-6">Status: YouTube Data API v3</p>
          <div className="flex-1 flex flex-col justify-center items-center text-center p-4 border border-dashed border-[#2D3748] rounded-lg bg-[#171b26]/50">
            <div className="relative w-32 h-32 mb-4">
              <svg className="w-full h-full" viewBox="0 0 36 36">
                <path className="stroke-[#313540] fill-none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" strokeWidth="3" />
                <path className="stroke-[#ec6a06] fill-none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" strokeDasharray="85, 100" strokeWidth="3" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-[#dfe2f1]">85%</span>
                <span className="text-[10px] text-[#CBD5E1]">QUOTA</span>
              </div>
            </div>
            <p className="text-sm font-medium mb-4">8.5k / 10k Units Remaining</p>
            <button className="w-full py-2 rounded bg-[#ec6a06]/10 border border-[#ec6a06]/30 text-[#ec6a06] text-sm font-bold hover:bg-[#ec6a06] hover:text-[#552100] transition-all">REFILL QUOTA</button>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="col-span-9 bg-[#1A1F2E]/70 backdrop-blur-sm rounded-xl p-6 border border-[#2D3748]/50">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-heading text-2xl text-[#dfe2f1]">Mission Output</h3>
            <a className="text-[#ffb3b6] text-sm font-bold hover:underline" href="#">View All</a>
          </div>
          <div className="space-y-4">
            {[
              { title: 'Project_Mars_Colonization_V2.mp4', mission: 'Auto-Cut Sequence', time: '12m ago', status: 'Rendered', color: 'success' },
              { title: 'Thumbnail_Batch_Alpha_01.zip', mission: 'Image Generation', time: '45m ago', status: 'Pending Review', color: 'info' },
              { title: 'Voiceover_Narration_Final.wav', mission: 'AI Synthesis', time: '2h ago', status: 'Rendered', color: 'success' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-4 p-3 rounded-lg hover:bg-[#313540]/20 border border-transparent hover:border-[#2D3748] transition-all cursor-pointer group">
                <div className="w-16 h-10 rounded bg-[#313540] overflow-hidden shrink-0 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[#e5bdbe] text-lg">movie</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold truncate">{item.title}</h4>
                  <p className="text-[12px] text-[#CBD5E1]">Mission: <span className="text-[#d0bcff]">{item.mission}</span> &bull; {item.time}</p>
                </div>
                <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${item.color === 'success' ? 'bg-[#22C55E]/10 border border-[#22C55E]/30' : 'bg-[#3B82F6]/10 border border-[#3B82F6]/30'}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${item.color === 'success' ? 'bg-[#22C55E]' : 'bg-[#3B82F6]'} ${item.status === 'Rendered' ? 'animate-pulse' : ''}`} />
                  <span className={`text-[10px] font-mono uppercase ${item.color === 'success' ? 'text-[#22C55E]' : 'text-[#3B82F6]'}`}>{item.status}</span>
                </div>
                <div className="flex gap-2">
                  <button className="p-2 text-[#CBD5E1] hover:text-[#ffb3b6]"><span className="material-symbols-outlined text-[18px]">edit</span></button>
                  <button className="p-2 text-[#CBD5E1] hover:text-[#ffb3b6]"><span className="material-symbols-outlined text-[18px]">download</span></button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="col-span-3 space-y-4">
          <div className="bg-[#1A1F2E]/70 backdrop-blur-sm rounded-xl p-6 bg-gradient-to-br from-[#1A1F2E] to-[#e11d48]/5 border-l-4 border-[#e11d48] border border-[#2D3748]/50">
            <h4 className="text-sm font-bold text-[#ffb3b6] uppercase mb-4 tracking-wider">Quick Actions</h4>
            <div className="grid grid-cols-1 gap-3">
              {[
                { icon: 'add_to_photos', label: 'New Upload', color: 'text-[#ffb3b6]' },
                { icon: 'view_quilt', label: 'Editor Grid', color: 'text-[#d0bcff]' },
                { icon: 'analytics', label: 'Full Reports', color: 'text-[#ffb690]' },
              ].map((action, i) => (
                <button key={i} className="flex items-center justify-between p-3 rounded bg-[#171b26] hover:bg-[#313540] border border-[#2D3748] transition-all group">
                  <div className="flex items-center gap-3">
                    <span className={`material-symbols-outlined ${action.color}`}>{action.icon}</span>
                    <span className="text-sm font-medium">{action.label}</span>
                  </div>
                  <span className="material-symbols-outlined text-[16px] text-[#CBD5E1] group-hover:translate-x-1 transition-transform">arrow_forward</span>
                </button>
              ))}
            </div>
          </div>
          <div className="bg-[#1A1F2E]/70 backdrop-blur-sm rounded-xl p-6 border border-[#2D3748]/50">
            <h4 className="text-sm font-bold text-[#dfe2f1] mb-4">Mission Queue</h4>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="w-1 h-8 bg-[#F59E0B] rounded-full" />
                <div>
                  <p className="text-[12px] font-bold">Auto-Subtitles Processing</p>
                  <p className="text-[10px] text-[#CBD5E1]">Channel: SpaceGeek &bull; 42%</p>
                </div>
              </div>
              <div className="flex gap-3 opacity-60">
                <div className="w-1 h-8 bg-[#2D3748] rounded-full" />
                <div>
                  <p className="text-[12px] font-bold">Metadata SEO Optimization</p>
                  <p className="text-[10px] text-[#CBD5E1]">In queue...</p>
                </div>
              </div>
            </div>
            <button className="w-full mt-6 py-2 text-[11px] font-mono text-[#CBD5E1] hover:text-[#ffb3b6] transition-colors text-center uppercase tracking-widest border-t border-[#2D3748] pt-4">Expand Queue</button>
          </div>
        </div>
      </div>
    </div>
  );
}
