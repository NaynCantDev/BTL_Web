// Trang "giữ chỗ" cho chức năng chưa làm. Ai phụ trách thì thay bằng trang thật.
export default function TodoPage({ title, owner, tasks = [] }) {
  return (
    <div className="container page">
      <div className="card todo-box">
        <span className="badge badge-warning">{owner}</span>
        <h1>{title}</h1>
        <p className="text-muted">Trang này chưa được làm. Việc cần làm:</p>
        <ul>
          {tasks.map((task) => (
            <li key={task}>{task}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
