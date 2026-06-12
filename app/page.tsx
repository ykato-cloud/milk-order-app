'use client';

import { useState } from 'react';
import { calcBottles, FacilityType } from '@/lib/calc';
import Link from 'next/link';

const GARDENS = [
  'はなほいく本園',
  'はなほいく小規模園',
  'その他',
];

export default function Home() {
  const [gardenName, setGardenName] = useState('');
  const [customGarden, setCustomGarden] = useState('');
  const [facilityType, setFacilityType] = useState<FacilityType>('認可保育園');
  const [infants, setInfants] = useState(0);
  const [toddlers34, setToddlers34] = useState(0);
  const [toddlers5, setToddlers5] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const totalChildren = infants + toddlers34 + toddlers5;
  const result = totalChildren > 0
    ? calcBottles(facilityType, infants, toddlers34, toddlers5)
    : null;

  const effectiveGarden = gardenName === 'その他' ? customGarden : gardenName;

  async function handleSave() {
    if (!result || !effectiveGarden) return;
    setSaving(true);
    await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        gardenName: effectiveGarden,
        facilityType,
        infants,
        toddlers34,
        toddlers5,
        totalChildren,
        recommendedBottles: result.recommended,
      }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="min-h-screen bg-blue-50">
      <header className="bg-blue-800 text-white p-4 shadow">
        <div className="max-w-xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold">🥛 牛乳発注計算</h1>
            <p className="text-blue-200 text-xs">登園人数を入力して発注本数を確認</p>
          </div>
          <Link href="/history" className="text-sm bg-blue-600 hover:bg-blue-500 px-3 py-1.5 rounded">
            発注履歴 →
          </Link>
        </div>
      </header>

      <main className="max-w-xl mx-auto p-4 space-y-4">
        {/* 園情報 */}
        <section className="bg-white rounded-xl shadow p-4 space-y-3">
          <h2 className="font-bold text-blue-800 text-sm border-b border-blue-100 pb-1">① 園の情報</h2>

          <div>
            <label className="text-xs text-gray-500 font-medium">園名</label>
            <select
              className="mt-1 w-full border rounded-lg p-2 text-sm"
              value={gardenName}
              onChange={e => setGardenName(e.target.value)}
            >
              <option value="">選択してください</option>
              {GARDENS.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
            {gardenName === 'その他' && (
              <input
                type="text"
                placeholder="園名を入力"
                className="mt-2 w-full border rounded-lg p-2 text-sm"
                value={customGarden}
                onChange={e => setCustomGarden(e.target.value)}
              />
            )}
          </div>

          <div>
            <label className="text-xs text-gray-500 font-medium">施設区分</label>
            <div className="mt-1 flex gap-2">
              {(['認可保育園', '小規模保育園'] as FacilityType[]).map(f => (
                <button
                  key={f}
                  onClick={() => setFacilityType(f)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                    facilityType === f
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 人数入力 */}
        <section className="bg-white rounded-xl shadow p-4 space-y-3">
          <h2 className="font-bold text-blue-800 text-sm border-b border-blue-100 pb-1">② 本日の登園人数</h2>

          {[
            { label: '乳児（0〜2歳）', key: 'infants', value: infants, setter: setInfants, hint: '80〜130ml/人' },
            { label: '幼児（3・4歳）', key: 't34', value: toddlers34, setter: setToddlers34, hint: '130〜200ml/人' },
            { label: '幼児（5歳）', key: 't5', value: toddlers5, setter: setToddlers5, hint: '130〜200ml/人' },
          ].map(({ label, key, value, setter, hint }) => (
            <div key={key} className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{label}</p>
                <p className="text-xs text-gray-400">{hint}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setter(Math.max(0, value - 1))}
                  className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-lg font-bold flex items-center justify-center"
                >−</button>
                <span className="w-10 text-center text-xl font-bold">{value}</span>
                <button
                  onClick={() => setter(value + 1)}
                  className="w-9 h-9 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-lg font-bold flex items-center justify-center"
                >＋</button>
              </div>
            </div>
          ))}

          <div className="bg-blue-50 rounded-lg p-2 text-center">
            <span className="text-xs text-gray-500">合計登園人数 </span>
            <span className="text-xl font-bold text-blue-800">{totalChildren}</span>
            <span className="text-xs text-gray-500"> 人</span>
          </div>
        </section>

        {/* 結果 */}
        {result && (
          <section className="bg-white rounded-xl shadow p-4 space-y-3">
            <h2 className="font-bold text-blue-800 text-sm border-b border-blue-100 pb-1">③ 発注本数</h2>

            <div className="bg-green-50 border-2 border-green-400 rounded-xl p-4 text-center">
              <p className="text-sm text-gray-500">推奨発注本数</p>
              <p className="text-6xl font-black text-green-700 my-1">{result.recommended}</p>
              <p className="text-sm text-gray-500">本（1本＝1リットル）</p>
              <p className="text-xs text-gray-400 mt-1">
                施設上下限：{result.facilityMin}〜{result.facilityMax}本
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-sm">
              <div className="bg-gray-50 rounded-lg p-2">
                <p className="text-xs text-gray-400">最低必要量</p>
                <p className="font-bold">{result.minBottles}本</p>
                <p className="text-xs text-gray-400">{result.minMl.toLocaleString()}ml</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-2">
                <p className="text-xs text-gray-400">目安量</p>
                <p className="font-bold text-blue-700">{result.stdBottles}本</p>
                <p className="text-xs text-gray-400">{result.stdMl.toLocaleString()}ml</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-2">
                <p className="text-xs text-gray-400">最大量</p>
                <p className="font-bold">{result.maxBottles}本</p>
                <p className="text-xs text-gray-400">{result.maxMl.toLocaleString()}ml</p>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-3 text-xs text-yellow-800 space-y-1">
              <p>🌞 <strong>夏など飲みがいい時期</strong>は最大発注量（{result.facilityMax}本）まで増やす</p>
              <p>♻ <strong>破棄が多い場合</strong>は最低基準（{result.facilityMin}本以上）まで減らしてよい</p>
            </div>

            <button
              onClick={handleSave}
              disabled={saving || !effectiveGarden}
              className={`w-full py-3 rounded-xl font-bold text-white transition-colors ${
                saved
                  ? 'bg-green-500'
                  : !effectiveGarden
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-blue-700 hover:bg-blue-800'
              }`}
            >
              {saved ? '✓ 発注履歴に保存しました' : saving ? '保存中...' : !effectiveGarden ? '園名を選択してください' : '発注履歴に保存する'}
            </button>
          </section>
        )}
      </main>
    </div>
  );
}
