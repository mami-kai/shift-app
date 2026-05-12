import { useState } from 'react';
import { Calendar, Settings, Users, Clock } from 'lucide-react';
import TeacherSettings from './components/TeacherSettings';
import WeeklyScheduleSettings from './components/WeeklyScheduleSettings';
import ShiftGenerator from './components/ShiftGenerator';
import ShiftCalendar from './components/ShiftCalendar';
import SubjectQuotaSettings from './components/SubjectQuotaSettings';

function App() {
  const [activeTab, setActiveTab] = useState<'teachers' | 'schedule' | 'quotas' | 'generator' | 'calendar'>('calendar');

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="mb-8">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Calendar className="text-blue-500" />
            <span>SmartShift</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">プレミアム塾シフト管理</p>
        </div>

        <nav className="flex-col gap-2">
          <div 
            className={`nav-item ${activeTab === 'calendar' ? 'active' : ''}`}
            onClick={() => setActiveTab('calendar')}
          >
            <Calendar size={20} />
            <span>カレンダー・出力</span>
          </div>
          <div 
            className={`nav-item ${activeTab === 'generator' ? 'active' : ''}`}
            onClick={() => setActiveTab('generator')}
          >
            <Clock size={20} />
            <span>シフト自動生成</span>
          </div>
          <div className="mt-6 mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            設定
          </div>
          <div 
            className={`nav-item ${activeTab === 'teachers' ? 'active' : ''}`}
            onClick={() => setActiveTab('teachers')}
          >
            <Users size={20} />
            <span>先生設定</span>
          </div>
          <div 
            className={`nav-item ${activeTab === 'schedule' ? 'active' : ''}`}
            onClick={() => setActiveTab('schedule')}
          >
            <Settings size={20} />
            <span>基本時間割設定</span>
          </div>
          <div 
            className={`nav-item ${activeTab === 'quotas' ? 'active' : ''}`}
            onClick={() => setActiveTab('quotas')}
          >
            <Settings size={20} />
            <span>月間コマ数設定</span>
          </div>
        </nav>
      </aside>

      <main className="main-content">
        <div className="animate-fade-in">
          {activeTab === 'teachers' && <TeacherSettings />}
          {activeTab === 'schedule' && <WeeklyScheduleSettings />}
          {activeTab === 'quotas' && <SubjectQuotaSettings />}
          {activeTab === 'generator' && <ShiftGenerator onGenerate={() => setActiveTab('calendar')} />}
          {activeTab === 'calendar' && <ShiftCalendar />}
        </div>
      </main>
    </div>
  );
}

export default App;
