// ===================== NGƯỜI 2 PHỤ TRÁCH =====================
// Custom hook debounce: chỉ trả về giá trị mới sau khi người dùng NGỪNG gõ `delay` ms.
// Cách dùng:
//   const [keyword, setKeyword] = useState('');
//   const debouncedKeyword = useDebounce(keyword, 500);
//   useEffect(() => { gọi API tìm kiếm với debouncedKeyword }, [debouncedKeyword]);
//
// TODO (Người 2): dùng useState + useEffect + setTimeout/clearTimeout.
// Tạm thời trả về luôn giá trị (CHƯA debounce) để code khác không bị lỗi.
// eslint-disable-next-line no-unused-vars
export default function useDebounce(value, delay = 500) {
  return value;
}
