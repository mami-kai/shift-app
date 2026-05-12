import { useState } from 'react';
import { useStore } from '../store/useStore';
import { generateShifts } from '../utils/shiftGenerator';
import { Clock, CheckCircle } from 'lucide-react';


interface Props {
  onGenerate: () => void;
}

const ShiftGenerator: React.FC<Props> = ({ onGenerate }) => {
  const { teachers, weeklySchedule, subjectQuotas, slots, setShifts } = useStore();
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
      setShifts(newShifts);
      setGeneratedCount(newShifts.length);
      setIsGenerating(false);
      
      // 生成成功後、少し待ってカレンダーへ遷移
      setTimeout(() => {
        onGenerate();
      }, 1500);
    }, 800);
  };

  return (
    <div className="flex-col gap-6 max-w-2xl mx-auto mt-8">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 text-blue-500 mb-4">
          <Clock size={32} />
        </div>
        <h2 className="text-2xl">シフト自動生成</h2>
        <p className="text-secondary mt-2">
          基本時間割と先生の休日設定を元に、1ヶ月分のシフトを自動生成します。
        </p>
      </div>

      <div className="glass-panel text-center">
        <div className="flex justify-center gap-4 mb-8">
          <div className="form-group mb-0 w-32">
            <label className="form-label text-left">年</label>
            <input 
              type="number" 
              className="form-input text-center text-lg font-bold" 
              value={year} 
              onChange={e => setYear(Number(e.target.value))} 
            />
          </div>
          <div className="form-group mb-0 w-32">
            <label className="form-label text-left">月</label>
            <select 
              className="form-select text-center text-lg font-bold"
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
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex flex-col items-center animate-fade-in text-green-700">
            <CheckCircle className="mb-2" size={24} />
            <p className="font-bold">{year}年{month}月のシフトを {generatedCount}コマ 生成しました！</p>
            <p className="text-sm mt-1">カレンダー画面へ移動します...</p>
          </div>
        )}

        <button 
          className={`btn btn-primary w-full py-3 text-lg justify-center transition-all ${isGenerating ? 'opacity-70 cursor-not-allowed' : ''}`}
          onClick={handleGenerate}
          disabled={isGenerating || generatedCount !== null}
        >
          {isGenerating ? '生成中...' : 'シフトを生成する'}
        </button>

        <div className="mt-6 text-left text-sm text-secondary bg-tertiary p-4 rounded-md">
          <h4 className="font-bold mb-2">生成のルール:</h4>
          <ul className="list-disc pl-5 space-y-1">
            <li>設定された基本時間割に沿ってコマを配置します。</li>
            <li>先生の定休日、指定休が優先されます。</li>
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
