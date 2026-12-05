import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Loading from '../../components/common/Loading';
import { DAYS, MEALS } from '../../utils/constants';
import {
  clearCheckedShopping,
  fetchMealPlan,
  selectCheckedShoppingKeys,
  selectMealPlanError,
  selectMealPlanStatus,
  selectShoppingList,
  toggleShoppingItem,
} from '../../store/mealPlanSlice';
import './MealPlanPage.css';

// ===================== NGƯỜI 5 PHỤ TRÁCH =====================
export default function ShoppingListPage() {
  const dispatch = useDispatch();
  const status = useSelector(selectMealPlanStatus);
  const error = useSelector(selectMealPlanError);
  const shoppingList = useSelector(selectShoppingList);
  const checkedKeys = useSelector(selectCheckedShoppingKeys);

  const [filterText, setFilterText] = useState('');
  const [hideChecked, setHideChecked] = useState(false);
  const [expandedKey, setExpandedKey] = useState('');
  const [copyMsg, setCopyMsg] = useState('');

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchMealPlan());
    }
  }, [status, dispatch]);

  const checkedSet = useMemo(() => new Set(checkedKeys), [checkedKeys]);

  const checkedCount = useMemo(
    () => shoppingList.filter((item) => checkedSet.has(item.key)).length,
    [shoppingList, checkedSet]
  );

  const progressPct =
    shoppingList.length > 0
      ? Math.round((checkedCount / shoppingList.length) * 100)
      : 0;

  const visibleItems = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return shoppingList.filter((item) => {
      if (hideChecked && checkedSet.has(item.key)) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.unit.toLowerCase().includes(q)
      );
    });
  }, [shoppingList, filterText, hideChecked, checkedSet]);

  const getMealLabel = (mealKey) =>
    MEALS.find((m) => m.key === mealKey)?.label || mealKey;

  const handleCopy = async () => {
    if (shoppingList.length === 0) return;
    const lines = shoppingList.map((item, idx) => {
      const mark = checkedSet.has(item.key) ? '[x]' : '[ ]';
      const qtyStr = item.quantity > 0 ? `${item.quantity} ${item.unit}`.trim() : item.unit || 'vừa đủ';
      return `${mark} ${idx + 1}. ${item.name}: ${qtyStr}`;
    });
    const content = `DANH SÁCH ĐI CHỢ TUẦN\n${lines.join('\n')}`;

    try {
      await navigator.clipboard.writeText(content);
      setCopyMsg('Đã sao chép danh sách đi chợ!');
    } catch {
      setCopyMsg('Trình duyệt không cho phép sao chép tự động.');
    }
    setTimeout(() => setCopyMsg(''), 2500);
  };

  if (status === 'loading') {
    return (
      <div className="container page">
        <Loading text="Đang tải danh sách đi chợ..." />
      </div>
    );
  }

  return (
    <div className="container page page-narrow">
      <div className="mp-header">
        <div>
          <h1 className="page-title" style={{ marginBottom: 6 }}>
            Danh sách đi chợ
          </h1>
          <p className="text-muted" style={{ marginBottom: 0 }}>
            Tự động cộng dồn nguyên liệu <strong>cùng tên + cùng đơn vị</strong> từ
            thực đơn tuần bằng <code>reduce</code>.
          </p>
        </div>

        <div className="mp-header__actions no-print">
          <Link to="/meal-plan" className="btn btn-outline btn-sm">
            ← Thực đơn tuần
          </Link>
          <button
            type="button"
            className="btn btn-light btn-sm"
            disabled={shoppingList.length === 0}
            onClick={handleCopy}
          >
            📋 Sao chép
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={shoppingList.length === 0}
            onClick={() => window.print()}
          >
            🖨️ In danh sách
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-error no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <span>{error}</span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => dispatch(fetchMealPlan())}
          >
            Thử tải lại
          </button>
        </div>
      )}
      {copyMsg && <div className="alert alert-success no-print">{copyMsg}</div>}

      <div className="card">
        <div className="sl-progress-wrap">
          <div className="sl-progress-head">
            <span>
              Đã mua: <strong>{checkedCount}/{shoppingList.length}</strong> nguyên liệu
            </span>
            <strong>{progressPct}%</strong>
          </div>
          <div className="sl-progress-bar">
            <div className="sl-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <div className="sl-toolbar no-print">
          <input
            type="text"
            placeholder="Tìm nguyên liệu cần mua..."
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
          />
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={hideChecked}
              onChange={(e) => setHideChecked(e.target.checked)}
            />
            <span className="text-small">Ẩn mục đã mua</span>
          </label>
          {checkedCount > 0 && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => dispatch(clearCheckedShopping())}
            >
              Bỏ tích ({checkedCount})
            </button>
          )}
        </div>

        {shoppingList.length === 0 ? (
          <div className="placeholder-box" style={{ padding: 24, borderRadius: 10 }}>
            <p style={{ marginBottom: 12 }}>
              Thực đơn tuần của bạn chưa có món ăn nào để tổng hợp nguyên liệu.
            </p>
            <Link to="/meal-plan" className="btn btn-primary btn-sm">
              + Lập thực đơn tuần ngay
            </Link>
          </div>
        ) : visibleItems.length === 0 ? (
          <p className="text-muted text-center">Không có nguyên liệu nào khớp bộ lọc.</p>
        ) : (
          <ul className="sl-list">
            {visibleItems.map((item) => {
              const isChecked = checkedSet.has(item.key);
              const isExpanded = expandedKey === item.key;

              return (
                <li
                  key={item.key}
                  className={`sl-item ${isChecked ? 'is-checked' : ''}`}
                >
                  <div className="sl-item__row">
                    <label className="sl-item__label">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => dispatch(toggleShoppingItem(item.key))}
                      />
                      <span className="sl-item__name">
                        {item.name}
                        {item.unit ? (
                          <span className="text-muted text-small" style={{ textTransform: 'none', fontWeight: 400 }}>
                            {' '}({item.unit})
                          </span>
                        ) : null}
                      </span>
                    </label>

                    <div className="sl-item__right">
                      {item.occurrences > 1 && (
                        <span className="badge badge-success">
                          Gộp {item.occurrences} bữa
                        </span>
                      )}
                      <strong className="sl-item__qty">
                        {item.quantity > 0
                          ? `${item.quantity} ${item.unit}`.trim()
                          : item.unit || 'vừa đủ'}
                      </strong>
                      <button
                        type="button"
                        className="mp-mini-btn no-print"
                        onClick={() =>
                          setExpandedKey(isExpanded ? '' : item.key)
                        }
                      >
                        {isExpanded ? 'Ẩn' : 'Xem món'}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <ul className="sl-sources">
                      {item.sources.map((src, idx) => (
                        <li key={`${src.day}-${src.meal}-${idx}`}>
                          {DAYS[src.day]} ({getMealLabel(src.meal)}) — {src.recipeTitle} (
                          {src.servings} phần):{' '}
                          <strong>
                            {src.quantity} {item.unit}
                          </strong>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
