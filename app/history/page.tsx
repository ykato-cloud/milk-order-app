'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Order = {
  id: number;
  created_at: string;
  garden_name: string;
  facility_type: string;
  infants: number;
  toddlers_34: number;
  toddlers_5: number;
  total_children: number;
  recommended_bottles: number;
};

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('ja-JP', { year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short' }) +
    ' ' + d.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' });
}

export default function HistoryPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterGarden, setFilterGarden] = useState('');

  useEffect(() => {
    fetch('/api/orders')
      .then(r => r.json())
      .then(data => { setOrders(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const gardens = Array.from(new Set(orders.map(o => o.garden_name)));
  const filtered = filterGarden ? orders.filter(o => o.garden_name === filterGarden) : orders;

  return (
    <div className="min-h-screen bg-blue-50">
      <header className="bg-blue-800 text-white p-4 shadow">
        <div className="max-w-xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold">📋 発注履歴</h1>
            <p className="text-blue-200 text-xs">過去100件を表示</p>
          </div>
          <Link href="/" className="text-sm bg-blue-600 hover:bg-blue-500 px-3 py-1.5 rounded">
            ← 計算画面
          </Link>
        </div>
      </header>

      <main className="max-w-xl mx-auto p-4 space-y-3">
        {/* フィルター */}
        {gardens.length > 1 && (
          <div className="bg-white rounded-xl shadow p-3">
            <select
              className="w-full border rounded-lg p-2 text-sm"
              value={filterGarden}
              onChange={e => setFilterGarden(e.target.value)}
            >
              <option value="">全園を表示</option>
              {gardens.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
        )}

        {loading && (
          <div className="text-center py-12 text-gray-400">読み込み中...</div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <p className="text-4xl mb-2">📭</p>
            <p>発注履歴がありません</p>
          </div>
        )}

        {filtered.map(order => (
          <div key={order.id} className="bg-white rounded-xl shadow p-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-bold text-gray-800">{order.garden_name}</p>
                <p className="text-xs text-gray-400">{order.facility_type}</p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-black text-green-700">{order.recommended_bottles}<span className="text-sm font-normal text-gray-500">本</span></p>
              </div>
            </div>
            <div className="mt-2 pt-2 border-t border-gray-100 flex justify-between text-xs text-gray-500">
              <span>
                乳児{order.infants}人 / 3・4歳{order.toddlers_34}人 / 5歳{order.toddlers_5}人
                　計{order.total_children}人
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-1">{formatDate(order.created_at)}</p>
          </div>
        ))}
      </main>
    </div>
  );
}
