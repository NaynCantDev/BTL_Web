export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <span>🍲 Sổ tay công thức nấu ăn</span>
        <span className="text-muted">Bài tập lớn Lập trình Web · {new Date().getFullYear()}</span>
      </div>
    </footer>
  );
}
