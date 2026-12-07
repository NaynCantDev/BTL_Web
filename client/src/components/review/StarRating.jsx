import { useState } from 'react';

// 5 ngôi sao. readOnly = true thì chỉ hiển thị, không bấm được
export default function StarRating({ value = 0, onChange, readOnly = false }) {
  const [hover, setHover] = useState(0);

  return (
    <span aria-label={`${value} trên 5 sao`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          onClick={() => !readOnly && onChange && onChange(n)}
          onMouseEnter={() => !readOnly && setHover(n)}
          onMouseLeave={() => !readOnly && setHover(0)}
          style={{
            cursor: readOnly ? 'default' : 'pointer',
            fontSize: 24,
            color: n <= (hover || value) ? '#f5a623' : '#ccc',
          }}
        >
          ★
        </span>
      ))}
    </span>
  );
}
