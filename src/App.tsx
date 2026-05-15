import { useState } from 'react';
import { Calendar, Settings, Users, Clock, Menu, X } from 'lucide-react';
import TeacherSettings from './components/TeacherSettings';
import WeeklyScheduleSettings from './components/WeeklyScheduleSettings';
import ShiftGenerator from './components/ShiftGenerator';
import ShiftCalendar from './components/ShiftCalendar';
import SubjectQuotaSettings from './components/SubjectQuotaSettings';

function App() {
  const [activeTab, setActiveTab] = useState<'teachers' | 'schedule' | 'quotas' | 'generator' | 'calendar'>('calendar');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleNavClick = (tab: typeof activeTab) => {
    setActiveTab(tab);
    setIsMenuOpen(false); // Close menu on SP after selection
  };

  return (
    <div className="l-app-container">
      <aside className="l-sidebar p-sidebar">
        <div className="u-flex u-justify-between u-items-center u-w-full md:u-flex-col md:u-items-start md:u-w-auto">
          <div>
            <h1 className="p-sidebar__logo">
              <Calendar className="u-text-blue-500" />
              <span>SmartShift</span>
            </h1>
            <p className="p-sidebar__desc">プレミアム塾シフト管理</p>
          </div>
          
          <button 
            className="p-sidebar__hamburger"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        <nav className={`p-sidebar__nav ${isMenuOpen ? 'p-sidebar__nav--open' : ''}`}>
          <div 
            className={`p-sidebar__item ${activeTab === 'calendar' ? 'p-sidebar__item--active' : ''}`}
            onClick={() => handleNavClick('calendar')}
          >
            <Calendar size={20} />
            <span>カレンダー・出力</span>
          </div>
          <div 
            className={`p-sidebar__item ${activeTab === 'generator' ? 'p-sidebar__item--active' : ''}`}
            onClick={() => handleNavClick('generator')}
          >
            <Clock size={20} />
            <span>シフト自動生成</span>
          </div>
          <div className="p-sidebar__heading">
            設定
          </div>
          <div 
            className={`p-sidebar__item ${activeTab === 'teachers' ? 'p-sidebar__item--active' : ''}`}
            onClick={() => handleNavClick('teachers')}
          >
            <Users size={20} />
            <span>先生設定</span>
          </div>
          <div 
            className={`p-sidebar__item ${activeTab === 'schedule' ? 'p-sidebar__item--active' : ''}`}
            onClick={() => handleNavClick('schedule')}
          >
            <Settings size={20} />
            <span>基本時間割設定</span>
          </div>
          <div 
            className={`p-sidebar__item ${activeTab === 'quotas' ? 'p-sidebar__item--active' : ''}`}
            onClick={() => handleNavClick('quotas')}
          >
            <Settings size={20} />
            <span>月間コマ数設定</span>
          </div>
        </nav>
      </aside>

      <main className="l-main">
        <div className="u-animate-fade-in">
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
