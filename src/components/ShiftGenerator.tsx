import { useState } from 'react';
import { useStore } from '../store/useStore';
import { generateShifts } from '../utils/shiftGenerator';
import { Clock, CheckCircle } from 'lucide-react';


interface Props {
  onGenerate: () => void;
}

const ShiftGenerator: React.FC<Props> = ({ onGenerate }) => {
  const { teachers, weeklySchedule, subjectQuotas, slots, mergeShifts } = useStore();
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 2); // 翌月をデフォルトに
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCount, setGeneratedCount] = useState<number | null>(null);

  const handleGenerate = () => {
    setIsGenerating(true);
    setGeneratedCount(null);

    // 擬似的なローディングエフェクト（UX向上のため）
    setTimeout(() => {
      const newShifts = generateShifts(year, month, teachers, weeklySchedule, subjectQuotas, slots);
      mergeShifts(year, month, newShifts);
      setGeneratedCount(newShifts.length);
      setIsGenerating(false);
      
      // 生成成功後、少し待ってカレンダーへ遷移
      setTimeout(() => {
        onGenerate();
      }, 1500);
    }, 800);
  };

  return (
    <div className="u-flex-col u-gap-6 u-mt-8" style={{ maxWidth: '42rem', margin: '0 auto' }}>
      <div className="u-text-center u-mb-8">
        <div className="u-flex u-items-center u-justify-center u-mb-4" style={{ width: '4rem', height: '4rem', borderRadius: '9999px', backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', margin: '0 auto' }}>
          <Clock size={32} />
        </div>
        <h2>シフト自動生成</h2>
        <p className="u-mt-2" style={{ color: 'var(--text-secondary)' }}>
          基本時間割と先生の休日設定を元に、1ヶ月分のシフトを自動生成します。
        </p>
      </div>

      <div className="c-glass-panel u-text-center">
        <div className="u-flex u-justify-center u-gap-4 u-mb-8">
          <div className="c-form-group u-mb-2" style={{ width: '8rem' }}>
            <label className="c-form-label u-text-left">年</label>
            <input 
              type="number" 
              className="c-form-input u-text-center u-text-lg u-font-bold" 
              value={year} 
              onChange={e => setYear(Number(e.target.value))} 
            />
          </div>
          <div className="c-form-group u-mb-2" style={{ width: '8rem' }}>
            <label className="c-form-label u-text-left">月</label>
            <select 
              className="c-form-select u-text-center u-text-lg u-font-bold"
              value={month}
              onChange={e => setMonth(Number(e.target.value))}
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                <option key={m} value={m}>{m}月</option>
              ))}
            </select>
          </div>
        </div>

        {generatedCount !== null && (
          <div className="u-mb-6 u-animate-fade-in u-flex-col u-items-center" style={{ padding: '1rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '0.5rem', color: '#047857' }}>
            <CheckCircle className="u-mb-2" size={24} />
            <p className="u-font-bold">{year}年{month}月のシフトを {generatedCount}コマ 生成しました！</p>
            <p className="u-text-sm u-mt-2">カレンダー画面へ移動します...</p>
          </div>
        )}

        <button 
          className="c-btn c-btn--primary c-btn--full u-text-lg u-justify-center"
          style={isGenerating ? { opacity: 0.7, cursor: 'not-allowed', padding: '0.75rem' } : { padding: '0.75rem' }}
          onClick={handleGenerate}
          disabled={isGenerating || generatedCount !== null}
        >
          {isGenerating ? '生成中...' : 'シフトを生成する'}
        </button>

        <div className="u-mt-6 u-text-left u-text-sm" style={{ color: 'var(--text-secondary)', backgroundColor: 'var(--bg-tertiary)', padding: '1rem', borderRadius: '0.375rem' }}>
          <h4 className="u-font-bold u-mb-2">生成のルール:</h4>
          <ul style={{ paddingLeft: '1.25rem', listStyleType: 'disc', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <li>設定された基本時間割に沿ってコマを配置します。</li>
            <li>先生の定休の曜日、希望休が優先されます。</li>
            <li>月間の休日日数を満たすように、残りの休日がランダムに割り振られます。</li>
            <li>基本担当者が休みの場合は、同じ科目を教えられる別の先生が自動的に割り当てられます。</li>
            <li>月間必要コマ数に満たない科目は、空いている枠にランダムに追加されます。</li>
            <li>誰も担当できないコマは「未定（赤色）」として表示されます。</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ShiftGenerator;
